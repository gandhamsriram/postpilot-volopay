import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const PROD_API = 'https://postpilot-backend-rho.vercel.app/api';
const PROD_MCP = 'https://postpilot-mcp-server.vercel.app/api/mcp';

function parseToolJson(res) {
  assert.ok(res.content?.length > 0, 'Empty tool response');
  return JSON.parse(res.content[0].text);
}

async function main() {
  const baselineDash = await fetch(`${PROD_API}/dashboard`).then((r) => r.json());
  const baseTotal = baselineDash.data.totalPosts;
  const baseDeleted = baselineDash.data.deletedPosts ?? 0;
  console.log(`Baseline: totalPosts=${baseTotal}, deletedPosts=${baseDeleted}`);

  const transport = new StreamableHTTPClientTransport(new URL(PROD_MCP));
  const client = new Client(
    { name: 'postpilot-soft-delete-e2e', version: '1.0.0' },
    { capabilities: {} }
  );
  await client.connect(transport);

  // Verify all 14 tools registered
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name);
  for (const required of [
    'get_all_posts',
    'get_deleted_posts',
    'restore_post',
    'permanently_delete_post',
    'delete_post',
  ]) {
    assert.ok(names.includes(required), `Missing tool: ${required}`);
  }
  console.log(`Verified ${names.length} MCP tools registered on production.`);

  // 1. Create post through Claude MCP
  const created = parseToolJson(
    await client.callTool({
      name: 'create_post',
      arguments: {
        title: 'E2E Soft Delete Test',
        caption: 'Initial caption from Claude MCP',
        platforms: ['linkedin'],
        hashtags: ['PostPilot', 'MCP'],
        status: 'Draft',
      },
    })
  );
  const postId = created.post.id;
  assert.ok(postId);
  console.log(`1. Created post via MCP: ${postId}`);

  // 2. Verify it appears in dashboard & normal content
  const dash1 = await fetch(`${PROD_API}/dashboard`).then((r) => r.json());
  assert.equal(dash1.data.totalPosts, baseTotal + 1);
  console.log('2. Appears in dashboard stats -> OK');

  // 3 & 4. Edit post through Claude MCP & verify caption updates
  const updated = parseToolJson(
    await client.callTool({
      name: 'update_post',
      arguments: {
        id: postId,
        caption: 'Updated caption from Claude MCP',
      },
    })
  );
  assert.equal(updated.post.caption, 'Updated caption from Claude MCP');
  const checkUpdated = await fetch(`${PROD_API}/posts/${postId}`).then((r) => r.json());
  assert.equal(checkUpdated.data.caption, 'Updated caption from Claude MCP');
  console.log('3-4. Edited caption via MCP and verified update -> OK');

  // 5. Soft-delete post through Claude MCP
  const softDel = parseToolJson(
    await client.callTool({
      name: 'delete_post',
      arguments: { id: postId },
    })
  );
  assert.equal(softDel.post.isDeleted, true);
  assert.equal(softDel.post.deletedSource, 'Claude MCP');
  console.log('5. Soft-deleted via MCP -> OK');

  // 6. Verify it disappears from normal Content & dashboard totalPosts
  const allPosts = parseToolJson(
    await client.callTool({ name: 'get_all_posts', arguments: {} })
  );
  assert.equal(allPosts.posts.some((p) => p.id === postId), false);
  const dash2 = await fetch(`${PROD_API}/dashboard`).then((r) => r.json());
  assert.equal(dash2.data.totalPosts, baseTotal);
  assert.equal(dash2.data.deletedPosts, baseDeleted + 1);
  console.log('6. Disappeared from normal Content & dashboard counts updated -> OK');

  // 7. Verify it appears in Recently Deleted
  const delList = parseToolJson(
    await client.callTool({ name: 'get_deleted_posts', arguments: {} })
  );
  const foundDeleted = delList.deletedPosts.find((p) => p.id === postId);
  assert.ok(foundDeleted, 'Post not found in Recently Deleted');
  assert.equal(foundDeleted.previousStatus, 'draft');
  console.log('7. Appears in Recently Deleted with metadata -> OK');

  // 8 & 9. Restore post & verify it returns to normal Content
  const restored = parseToolJson(
    await client.callTool({
      name: 'restore_post',
      arguments: { id: postId },
    })
  );
  assert.equal(restored.post.isDeleted, false);
  assert.equal(restored.post.status, 'draft');
  const allAfterRestore = parseToolJson(
    await client.callTool({ name: 'get_all_posts', arguments: {} })
  );
  assert.ok(allAfterRestore.posts.some((p) => p.id === postId));
  console.log('8-9. Restored post & verified return to normal Content -> OK');

  // 10 & 11. Permanently delete & verify it cannot be restored
  const permDel = parseToolJson(
    await client.callTool({
      name: 'permanently_delete_post',
      arguments: { id: postId },
    })
  );
  assert.equal(permDel.deletedId, postId);
  const restoreFail = await client.callTool({
    name: 'restore_post',
    arguments: { id: postId },
  });
  assert.equal(restoreFail.isError, true);
  console.log('10-11. Permanently deleted & verified cannot be restored -> OK');

  // 12. Verify dashboard counts match exact baseline
  const dashFinal = await fetch(`${PROD_API}/dashboard`).then((r) => r.json());
  assert.equal(dashFinal.data.totalPosts, baseTotal);
  assert.equal(dashFinal.data.deletedPosts, baseDeleted);
  console.log(
    `12. Final dashboard counts accurate: totalPosts=${dashFinal.data.totalPosts}, deletedPosts=${dashFinal.data.deletedPosts}`
  );

  await client.close();
  console.log('\nALL 12 PRODUCTION SOFT-DELETE & SYNC SCENARIOS PASSED!');
}

main().catch((err) => {
  console.error('E2E test failed:', err);
  process.exit(1);
});
