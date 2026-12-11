#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createPostPilotServer } from './createServer.js';

async function main() {
  const server = createPostPilotServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('PostPilot MCP server running on stdio');
}

main().catch((err) => {
  console.error('Fatal error in PostPilot MCP server:', err);
  process.exit(1);
});
