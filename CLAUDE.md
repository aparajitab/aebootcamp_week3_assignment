# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `pnpm dev` - Start development server with Turbopack
- `pnpm build` - Build production app with Turbopack
- `pnpm start` - Start production server
- `pnpm tsc --noEmit` - Run TypeScript compiler to check for type errors

## Code Quality

**IMPORTANT**: Always run `pnpm tsc --noEmit` after writing or modifying any code to ensure there are no TypeScript errors before considering the task complete.

## Package Manager

This project strictly uses **pnpm**. Do not use npm or yarn.

## Architecture

This is a TypeScript Next.js 15 starter template for AI-powered applications:

### Core Stack
- **Next.js 15** with App Router
- **AI SDK 5** with OpenAI GPT-5 integration
- **shadcn/ui** components (New York style, neutral base color)
- **Tailwind CSS v4** for styling

### Key Directories
- `app/` - Next.js App Router pages and API routes
- `app/api/chat/` - AI chat endpoint using non-streaming `generateText()`
- `app/api/scrape/` - Web scraping endpoint using Firecrawl MCP
- `components/ui/` - shadcn/ui components
- `lib/utils.ts` - Utility functions including `cn()` for className merging
- `lib/mcp/` - MCP (Model Context Protocol) clients and utilities

### AI Integration
- Uses AI SDK 5's `generateText()` for non-streaming responses
- Configured for GPT-5 via OpenAI provider
- API route at `/api/chat` expects `{ message: string }` and returns `{ response: string }`
- Requires `OPENAI_API_KEY` in `.env.local`

### RAG Integration
- Uses Vectorize for RAG Integration
- Requires `VECTORIZE_ACCCESS_TOKEN` in `.env.local`
- Requires `VECTORIZE_PIPELINE_ID` in `.env.local`
- Requires `VECTORIZE_ORG_ID` in `.env.local`

### MCP Integration
- **MCP (Model Context Protocol)** for connecting to external tools and services
- **Firecrawl MCP Client** for web scraping, crawling, and search
  - SSE-based transport for hosted MCP server
  - Located in `lib/mcp/`
  - See `lib/mcp/CLAUDE.md` for detailed documentation
- Requires `FIRECRAWL_API_KEY` in `.env.local`
- Example API route: `/api/scrape` demonstrates AI SDK + Firecrawl MCP usage
- Integration with AI SDK 5 for tool calling capabilities

### UI Components
- **shadcn/ui** configured with:
  - New York style
  - Neutral base color with CSS variables
  - Import aliases: `@/components`, `@/lib/utils`, `@/components/ui`
  - Lucide React for icons
- **AI Elements** from Vercel:
  - Pre-built components for AI applications
  - Located in `components/ai-elements/`
  - Key components: Conversation, Message, PromptInput
  - Uses `UIMessage` type from AI SDK

### Adding Components
- shadcn/ui: `pnpm dlx shadcn@latest add [component-name]`
- AI Elements: `pnpm dlx ai-elements@latest` (adds all components)

## Environment Setup

Create `.env.local` with:
```
OPENAI_API_KEY=your_openai_api_key_here
VECTORIZE_ACCESS_TOKEN=your_vectorize_token
VECTORIZE_ENDPOINT=your_vectorize_endpoint
VECOTORIZE_ORG_ID=your_vectorize_id
VECOTRiZE_PIPELINE_ID=your_pipeline_id
FIRECRAWL_API_KEY=your_firecrawl_api_key_here
```