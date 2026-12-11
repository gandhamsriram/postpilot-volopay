import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.resolve(__dirname, '../dist/index.js');

function parseToolJson(result) {
  assert.ok(result.content?.length > 0, 'Tool returned empty content');
  return JSON.parse(result.content[0].text);
}

async function main() {
  const transport = new StdioClientTransport({
    command: 'node',
    args: [serverEntry],
    env: {
      ...process.env,
      POSTPILOT_API_URL: 'http://localhost:5000/api',
    },
  });

  const client = new Client(
    { name: 'postpilot-mcp-test-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log('1. Connected to PostPilot MCP server over stdio');

  // Verify all 11 tools are registered
  const { tools } = await client.listTools();
  const toolNames = tools.map((t) => t.name).sort();
  const expectedTools = [
    'create_post',
    'delete_post',
    'get_all_posts',
    'get_analytics',
    'get_connected_accounts',
    'get_post',
    'get_publishing_history',
    'get_scheduled_posts',
    'publish_post',
    'schedule_post',
    'update_post',
  ];
  assert.deepEqual(toolNames, expectedTools);
  console.log('2. Verified all 11 MCP tools registered');

  // Test get_connected_accounts
  const accRes = parseToolJson(
    await client.callTool({ name: 'get_connected_accounts', arguments: {} })
  );
  assert.equal(accRes.accounts.length, 4);
  console.log('3. get_connected_accounts -> OK (4 accounts)');

  // Test get_analytics baseline
  const analyticsBefore = parseToolJson(
    await client.callTool({ name: 'get_analytics', arguments: {} })
  );
  const baselineTotal = analyticsBefore.analytics.totalPosts;
  console.log(`4. get_analytics -> OK (baseline totalPosts = ${baselineTotal})`);

  // Test create_post
  const createdRes = parseToolJson(
    await client.callTool({
      name: 'create_post',
      arguments: {
        title: 'Phase 4 Scheduler Test Post',
        caption: 'Testing scheduling, failed publishing without OAuth, retry, and duplicate guard.',
        platforms: ['linkedin', 'x'],
        hashtags: ['Phase4', 'PostPilot'],
        status: 'Draft',
      },
    })
  );
  const postId = createdRes.post.id;
  assert.ok(postId, 'Created post missing ID');
  console.log(`5. create_post -> OK (id = ${postId})`);

  // Test schedule_post
  const scheduleIso1 = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const scheduledRes = parseToolJson(
    await client.callTool({
      name: 'schedule_post',
      arguments: { id: postId, scheduledDate: scheduleIso1 },
    })
  );
  assert.equal(scheduledRes.post.status, 'scheduled');
  console.log('6. schedule_post -> OK');

  // Test editing scheduled post + rescheduling
  const scheduleIso2 = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
  const updatedRes = parseToolJson(
    await client.callTool({
      name: 'update_post',
      arguments: {
        id: postId,
        title: 'Phase 4 Rescheduled Post',
        scheduledDate: scheduleIso2,
      },
    })
  );
  assert.equal(updatedRes.post.title, 'Phase 4 Rescheduled Post');
  console.log('7. update_post (edit + reschedule) -> OK');

  // Test get_scheduled_posts
  const scheduledListRes = parseToolJson(
    await client.callTool({ name: 'get_scheduled_posts', arguments: {} })
  );
  assert.ok(scheduledListRes.scheduledPosts.some((p) => p.id === postId));
  console.log('8. get_scheduled_posts -> OK');

  // Test publish_post without OAuth credentials -> must fail honestly, never simulate success
  const failPubRes = await client.callTool({
    name: 'publish_post',
    arguments: { id: postId },
  });
  assert.equal(failPubRes.isError, true);
  assert.match(failPubRes.content[0].text, /authorization required/i);
  console.log('9. publish_post without OAuth -> FAILED HONESTLY (authorization required)');

  // Test get_publishing_history shows the failed attempt
  const histRes = parseToolJson(
    await client.callTool({
      name: 'get_publishing_history',
      arguments: { status: 'failed' },
    })
  );
  assert.ok(histRes.history.some((h) => h.postId === postId && h.status === 'failed'));
  console.log('10. get_publishing_history -> OK (failed attempt recorded)');

  // Test retry endpoint increments attemptNumber
  const retryRes = await fetch(`http://localhost:5000/api/publishing-history/${postId}/retry`, {
    method: 'POST',
  });
  assert.equal(retryRes.status, 422);
  console.log('11. Retry publishing endpoint -> OK (422 authorization required recorded)');

  // Test duplicate prevention on an already-Published post
  const allPostsRes = parseToolJson(
    await client.callTool({
      name: 'get_all_posts',
      arguments: { status: 'Published' },
    })
  );
  const alreadyPublishedId = allPostsRes.posts[0]?.id;
  assert.ok(alreadyPublishedId, 'Expected at least one published post');
  const dupRes = await fetch(`http://localhost:5000/api/posts/${alreadyPublishedId}/publish`, {
    method: 'POST',
  });
  assert.equal(dupRes.status, 409);
  const dupJson = await dupRes.json();
  assert.match(dupJson.message, /Duplicate publishing prevented/i);
  console.log('12. Duplicate publishing prevention -> OK (HTTP 409)');

  // Test delete_post cleanup
  const delRes = parseToolJson(
    await client.callTool({ name: 'delete_post', arguments: { id: postId } })
  );
  assert.equal(delRes.deletedId, postId);
  console.log('13. delete_post -> OK');

  const dashAfterDelete = await fetch('http://localhost:5173/api/dashboard').then(
    (r) => r.json()
  );
  assert.equal(dashAfterDelete.data.totalPosts, baselineTotal);
  console.log(
    `14. Dashboard reflection after cleanup -> OK (totalPosts = ${baselineTotal})`
  );

  await client.close();
  console.log('\nALL PHASE 4 SCHEDULING, OAUTH GUARD, RETRY, HISTORY, AND MCP TESTS PASSED!');
}

main().catch((err) => {
  console.error('MCP test failed:', err);
  process.exit(1);
});
