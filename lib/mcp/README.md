# MCP (Model Context Protocol) Integration

This directory contains the MCP client implementation for connecting to external MCP servers, with a focus on the Firecrawl hosted MCP server for web scraping capabilities.

## Overview

The MCP integration provides:
- **SSE-based transport** for connecting to hosted MCP servers
- **Firecrawl MCP Client** for web scraping, crawling, mapping, and search
- **AI SDK integration** - Tools are automatically converted to AI SDK format
- **Type-safe** implementation with full TypeScript support

## Quick Start

### 1. Environment Setup

Add your Firecrawl API key to `.env.local`:

```bash
FIRECRAWL_API_KEY=your_firecrawl_api_key_here
```

### 2. Basic Usage

#### Option A: Using the Convenience Function

```typescript
import { getFirecrawlTools } from '@/lib/mcp';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

// Get Firecrawl tools (auto-connects and auto-closes)
const tools = await getFirecrawlTools();

// Use with AI SDK
const result = await generateText({
  model: openai('gpt-4o'),
  tools,
  prompt: 'Scrape https://example.com and summarize the content',
});

console.log(result.text);
```

#### Option B: Manual Client Management

```typescript
import { createFirecrawlClient } from '@/lib/mcp';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

// Create and connect client
const client = await createFirecrawlClient();

try {
  // Get tools
  const tools = await client.getTools();

  // Use with AI SDK
  const result = await generateText({
    model: openai('gpt-4o'),
    tools,
    prompt: 'Scrape https://example.com and summarize the content',
  });

  console.log(result.text);
} finally {
  // Important: Clean up connection
  await client.close();
}
```

### 3. API Route Example

See `/app/api/scrape/route.ts` for a complete Next.js API route example:

```bash
# POST request
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

## Directory Structure

```
lib/mcp/
├── CLAUDE.md          # Claude Code instructions and rules
├── README.md          # This file
├── index.ts           # Main exports
├── clients/
│   └── firecrawl.ts  # Firecrawl MCP client implementation
├── types/
│   └── index.ts      # TypeScript type definitions
└── utils/
    └── index.ts      # Utility functions
```

## Available Tools

When connected to Firecrawl MCP server, the following tools are available:

- **scrape**: Scrape a single URL and extract content in various formats (markdown, HTML, etc.)
- **crawl**: Crawl a website starting from a URL with depth and filtering options
- **map**: Map out a website's structure and sitemap
- **search**: Search the web using Firecrawl's search capabilities

## Architecture

### Client Interface

All MCP clients implement the `MCPClient` interface:

```typescript
interface MCPClient {
  name: string;
  connect(): Promise<void>;
  getTools(): Promise<Record<string, Tool>>;
  executeTool(name: string, args: any): Promise<any>;
  close(): Promise<void>;
  isConnected(): boolean;
}
```

### Transport Layer

The Firecrawl client uses **SSE (Server-Sent Events)** transport:
- Long-lived connection for bidirectional communication
- Implements MCP protocol over SSE
- Automatic API key authentication via request headers

### Tool Conversion

MCP tools are automatically converted to AI SDK `Tool` format:

```typescript
// MCP Tool → AI SDK Tool
{
  name: "scrape",
  description: "Scrape a URL",
  inputSchema: { type: "object", properties: {...} }
}
// ↓ Converts to ↓
{
  description: "Scrape a URL",
  inputSchema: jsonSchema({ type: "object", properties: {...} }),
  execute: async (args) => { ... }
}
```

## Error Handling

The library provides comprehensive error handling:

```typescript
try {
  const client = await createFirecrawlClient();
  const tools = await client.getTools();
  // ... use tools
} catch (error) {
  if (error.message.includes('FIRECRAWL_API_KEY')) {
    console.error('Missing API key');
  } else if (error.message.includes('connection')) {
    console.error('Failed to connect to MCP server');
  } else {
    console.error('MCP error:', error);
  }
}
```

## Type Safety

All types are fully typed with TypeScript:

```typescript
import type {
  MCPClient,
  FirecrawlScrapeParams,
  FirecrawlCrawlParams,
  // ... other types
} from '@/lib/mcp';
```

## Best Practices

1. **Always close connections** when done to prevent resource leaks
2. **Use try-finally blocks** to ensure cleanup happens
3. **Handle errors gracefully** with proper error messages
4. **Validate environment variables** before starting
5. **Log operations** for debugging in production

## Testing

Run type check to ensure everything compiles:

```bash
pnpm tsc --noEmit
```

## Adding New MCP Servers

To add a new MCP server client:

1. Create a new file in `clients/` (e.g., `clients/myserver.ts`)
2. Implement the `MCPClient` interface
3. Choose transport (SSE or stdio)
4. Export from `index.ts`
5. Update `CLAUDE.md` with documentation

Example:

```typescript
// lib/mcp/clients/myserver.ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import type { MCPClient } from '../types';

export class MyServerMCPClient implements MCPClient {
  // ... implementation
}
```

## References

- [Firecrawl MCP Server Docs](https://docs.firecrawl.dev/mcp-server)
- [AI SDK MCP Tools Cookbook](https://ai-sdk.dev/cookbook/node/mcp-tools)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## Troubleshooting

### Connection Issues

If you get connection errors:
- Check that `FIRECRAWL_API_KEY` is set correctly
- Verify the SSE endpoint is reachable
- Check network/firewall settings

### Type Errors

If you get type errors:
- Run `pnpm tsc --noEmit` to see all errors
- Ensure `@modelcontextprotocol/sdk` is installed
- Check that AI SDK version is compatible

### Tool Execution Errors

If tools fail to execute:
- Check the tool input matches the schema
- Verify API key has necessary permissions
- Review Firecrawl API limits and quotas

## Support

For issues specific to:
- **This implementation**: Create an issue in this repo
- **Firecrawl MCP**: Check [Firecrawl docs](https://docs.firecrawl.dev)
- **MCP Protocol**: Check [MCP specification](https://modelcontextprotocol.io/)
- **AI SDK**: Check [Vercel AI SDK docs](https://sdk.vercel.ai)
