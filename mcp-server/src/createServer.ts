import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { apiRequest } from './apiClient.js';

const PlatformEnum = z.enum(['instagram', 'facebook', 'linkedin', 'x']);
const StatusEnum = z.enum(['Draft', 'Scheduled', 'Published']);

function formatSuccess(data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function formatError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: `Error: ${message}`,
      },
    ],
  };
}

export function createPostPilotServer() {
  const server = new McpServer({
    name: 'postpilot-mcp',
    version: '1.0.0',
  });

  // 1. create_post
  server.tool(
    'create_post',
    'Create a new social media post in PostPilot (Draft, Scheduled, or Published) and persist it to MongoDB.',
    {
      title: z.string().min(1, 'Title is required').max(160),
      caption: z.string().min(1, 'Caption is required').max(10000),
      platforms: z
        .array(PlatformEnum)
        .min(1, 'At least one platform is required'),
      hashtags: z.array(z.string()).optional().default([]),
      imageUrl: z.string().optional().default(''),
      status: StatusEnum.optional().default('Draft'),
      scheduledDate: z
        .string()
        .datetime({ message: 'scheduledDate must be a valid ISO-8601 datetime' })
        .optional(),
    },
    async ({
      title,
      caption,
      platforms,
      hashtags,
      imageUrl,
      status,
      scheduledDate,
    }) => {
      try {
        if (status === 'Scheduled' && !scheduledDate) {
          return formatError(
            new Error('scheduledDate (ISO-8601) is required when status is Scheduled')
          );
        }

        const res = await apiRequest('/posts', {
          method: 'POST',
          body: JSON.stringify({
            title,
            caption,
            platform: platforms,
            hashtags,
            imageUrl,
            status,
            scheduledDate: scheduledDate || null,
          }),
        });

        return formatSuccess({
          message: `Post "${title}" created with status ${status}.`,
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 2. get_all_posts
  server.tool(
    'get_all_posts',
    'Retrieve all posts from PostPilot with optional filters for status, platform, or search keyword.',
    {
      status: z.enum(['all', 'Draft', 'Scheduled', 'Published', 'Failed']).optional(),
      platform: z.enum(['all', 'instagram', 'facebook', 'linkedin', 'x']).optional(),
      search: z.string().optional(),
    },
    async ({ status, platform, search }) => {
      try {
        const params = new URLSearchParams();
        if (status && status !== 'all') params.set('status', status);
        if (platform && platform !== 'all') params.set('platform', platform);
        if (search && search.trim()) params.set('search', search.trim());

        const qs = params.toString();
        const res = await apiRequest(`/posts${qs ? `?${qs}` : ''}`);
        return formatSuccess({
          count: res.count ?? 0,
          posts: res.data ?? [],
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 3. get_post
  server.tool(
    'get_post',
    'Get a single PostPilot post by its MongoDB ID.',
    {
      id: z.string().min(1, 'Post ID is required'),
    },
    async ({ id }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}`);
        return formatSuccess({ post: res.data });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 4. update_post
  server.tool(
    'update_post',
    'Update an existing post in PostPilot (title, caption, platforms, hashtags, imageUrl, status, or scheduledDate).',
    {
      id: z.string().min(1, 'Post ID is required'),
      title: z.string().min(1).max(160).optional(),
      caption: z.string().min(1).max(10000).optional(),
      platforms: z.array(PlatformEnum).min(1).optional(),
      hashtags: z.array(z.string()).optional(),
      imageUrl: z.string().optional(),
      status: StatusEnum.optional(),
      scheduledDate: z.string().datetime().nullable().optional(),
    },
    async ({ id, platforms, ...rest }) => {
      try {
        const body: Record<string, unknown> = { ...rest };
        if (platforms !== undefined) body.platform = platforms;

        if (Object.keys(body).length === 0) {
          return formatError(
            new Error('Provide at least one field to update on the post.')
          );
        }

        const res = await apiRequest(`/posts/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });

        return formatSuccess({
          message: 'Post updated successfully.',
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 5. delete_post (Soft Delete)
  server.tool(
    'delete_post',
    'Soft-delete a post in PostPilot (moves it to Recently Deleted so it can be restored later).',
    {
      id: z.string().min(1, 'Post ID is required'),
    },
    async ({ id }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          body: JSON.stringify({
            deletedSource: 'Claude MCP',
            deletedBy: 'Claude',
          }),
        });
        return formatSuccess({
          message: res.message || 'Post moved to Recently Deleted.',
          deletedId: res.id || id,
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 5b. get_deleted_posts
  server.tool(
    'get_deleted_posts',
    'Retrieve all soft-deleted posts in Recently Deleted.',
    {},
    async () => {
      try {
        const res = await apiRequest('/posts/deleted');
        return formatSuccess({
          count: res.count ?? 0,
          deletedPosts: res.data ?? [],
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 5c. restore_post
  server.tool(
    'restore_post',
    'Restore a soft-deleted post from Recently Deleted back to its previous status.',
    {
      id: z.string().min(1, 'Post ID is required'),
    },
    async ({ id }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}/restore`, {
          method: 'POST',
        });
        return formatSuccess({
          message: res.message || 'Post restored successfully.',
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 5d. permanently_delete_post
  server.tool(
    'permanently_delete_post',
    'Permanently delete a post from MongoDB so it cannot be restored.',
    {
      id: z.string().min(1, 'Post ID is required'),
    },
    async ({ id }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}/permanent`, {
          method: 'DELETE',
        });
        return formatSuccess({
          message: res.message || 'Post permanently deleted.',
          deletedId: res.id || id,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 6. schedule_post
  server.tool(
    'schedule_post',
    'Schedule or reschedule an existing PostPilot post for a specific ISO-8601 date and time.',
    {
      id: z.string().min(1, 'Post ID is required'),
      scheduledDate: z
        .string()
        .datetime({ message: 'scheduledDate must be a valid ISO-8601 datetime' }),
    },
    async ({ id, scheduledDate }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({
            status: 'Scheduled',
            scheduledDate,
          }),
        });
        return formatSuccess({
          message: `Post scheduled for ${scheduledDate}.`,
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 7. get_scheduled_posts
  server.tool(
    'get_scheduled_posts',
    'Retrieve all currently scheduled posts in PostPilot.',
    {},
    async () => {
      try {
        const res = await apiRequest('/posts?status=Scheduled');
        return formatSuccess({
          count: res.count ?? 0,
          scheduledPosts: res.data ?? [],
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 8. get_analytics
  server.tool(
    'get_analytics',
    'Retrieve PostPilot dashboard and platform-wise analytics directly from MongoDB.',
    {},
    async () => {
      try {
        const res = await apiRequest('/dashboard');
        return formatSuccess({
          analytics: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 9. get_connected_accounts
  server.tool(
    'get_connected_accounts',
    'List all social media accounts (Instagram, Facebook, LinkedIn, X) and their connection status in PostPilot.',
    {},
    async () => {
      try {
        const res = await apiRequest('/accounts');
        return formatSuccess({
          accounts: res.data ?? [],
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 10. publish_post
  server.tool(
    'publish_post',
    'Attempt to publish an eligible PostPilot post through connected OAuth platform APIs. Fails honestly if account authorization is missing.',
    {
      id: z.string().min(1, 'Post ID is required'),
    },
    async ({ id }) => {
      try {
        const res = await apiRequest(`/posts/${encodeURIComponent(id)}/publish`, {
          method: 'POST',
        });
        return formatSuccess({
          message: res.message || 'Post published successfully.',
          post: res.data,
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  // 11. get_publishing_history
  server.tool(
    'get_publishing_history',
    'Retrieve publishing attempt history including successes, failures, timestamps, and error messages.',
    {
      status: z.enum(['all', 'success', 'failed']).optional().default('all'),
    },
    async ({ status }) => {
      try {
        const qs = status && status !== 'all' ? `?status=${status}` : '';
        const res = await apiRequest(`/publishing-history${qs}`);
        return formatSuccess({
          history: res.data ?? [],
        });
      } catch (err) {
        return formatError(err);
      }
    }
  );

  return server;
}
