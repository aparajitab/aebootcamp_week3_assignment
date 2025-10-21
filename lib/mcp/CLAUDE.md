# MCP (Model Context Protocol) - Claude Code Instructions

This directory contains MCP client implementations and utilities for connecting to various MCP servers.

## IMPORTANT: Documentation-First Development Rule

**Before implementing, modifying, or debugging ANY MCP-related code, you MUST:**

1. **Fetch and read the relevant documentation** using the WebFetch tool
2. **Understand the current specifications** before writing code
3. **Verify implementation details** against the official docs
4. **Check for API changes** if encountering errors

This ensures implementations stay up-to-date with the latest MCP specifications and best practices.

## Required Documentation Links

### Official MCP Documentation
- **MCP Protocol Specification**: https://modelcontextprotocol.io/
- **MCP SDK Documentation**: https://github.com/modelcontextprotocol/typescript-sdk

### Firecrawl MCP Server
- **Firecrawl MCP Server Docs**: https://docs.firecrawl.dev/mcp-server
  - Read this for Firecrawl-specific MCP implementation details
  - Contains SSE endpoint, authentication, and available tools

### AI SDK Integration
- **AI SDK MCP Tools Cookbook**: https://ai-sdk.dev/cookbook/node/mcp-tools
  - Read this for AI SDK + MCP integration patterns
  - Contains examples of tool conversion and usage

## When to Fetch Documentation

Always fetch and read the docs when:
- Creating a new MCP client
- Adding new MCP server integrations
- Debugging connection or authentication issues
- Updating existing MCP code
- Encountering type errors or API mismatches
- Implementing new MCP features

## Architecture Overview

```
lib/mcp/
├── CLAUDE.md           # This file - documentation and rules
├── README.md           # User-facing documentation
├── index.ts            # Main exports
├── clients/            # MCP client implementations
│   └── firecrawl.ts   # Firecrawl MCP client with SSE transport
├── types/              # TypeScript types for MCP
│   └── index.ts       # Shared MCP types
└── utils/              # MCP utilities
    └── index.ts       # Helper functions for MCP operations
```

## Current Implementations

### Firecrawl MCP Client
- **Type**: SSE-based hosted MCP server
- **Endpoint**: `https://mcp.firecrawl.dev/sse`
- **Authentication**: API key via `FIRECRAWL_API_KEY` environment variable
- **Tools**: scrape, crawl, map, search

## Environment Setup

Required environment variables in `.env.local`:
```
FIRECRAWL_API_KEY=your_firecrawl_api_key_here
```

## Dependencies

- `@modelcontextprotocol/sdk`: Core MCP SDK for TypeScript
- `ai`: Vercel AI SDK for tool integration
- Next.js for environment variable management

## Example Usage

```typescript
import { createFirecrawlClient } from '@/lib/mcp/clients/firecrawl';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

// Create client and get tools
const client = await createFirecrawlClient();
const tools = await client.getTools();

// Use with AI SDK
const result = await generateText({
  model: openai('gpt-4o'),
  tools,
  prompt: 'Scrape https://example.com and summarize the content',
});

// Clean up
await client.close();
```

## Development Workflow

1. **Read documentation first** - Use WebFetch to get latest specs
2. **Implement based on docs** - Follow official patterns and examples
3. **Type check** - Run `pnpm tsc --noEmit` to verify types
4. **Test functionality** - Verify connections and tool execution
5. **Update this file** - Add new implementations to the list

## Adding New MCP Servers

When adding a new MCP server client:

1. **Fetch and read** the MCP server's documentation
2. **Determine transport** (SSE or stdio)
3. **Implement MCPClient interface** in `clients/`
4. **Export from index.ts**
5. **Update this CLAUDE.md** with the new implementation details
6. **Update README.md** with usage examples

## Troubleshooting

When encountering issues:

1. **Fetch the documentation** - Check for API changes or updates
2. **Verify environment variables** - Ensure all required vars are set
3. **Check type compatibility** - AI SDK and MCP SDK versions may have changed
4. **Test connection** - Verify network access to MCP endpoints
5. **Review logs** - Check console output for detailed error messages
