/**
 * Scrape API Route
 *
 * Example API route demonstrating Firecrawl MCP client usage with AI SDK.
 * This route uses the AI SDK with Firecrawl tools to scrape and analyze web pages.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { createFirecrawlClient } from '@/lib/mcp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/scrape
 *
 * Request body:
 * {
 *   url: string;           // URL to scrape
 *   prompt?: string;       // Optional custom prompt (defaults to summarization)
 * }
 *
 * Response:
 * {
 *   success: boolean;
 *   response?: string;     // AI-generated response
 *   error?: string;        // Error message if failed
 * }
 */
export async function POST(req: NextRequest) {
  let firecrawlClient: Awaited<ReturnType<typeof createFirecrawlClient>> | null = null;

  try {
    // Parse request body
    const body = await req.json();
    const { url, prompt } = body;

    // Validate input
    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { success: false, error: 'URL is required and must be a string' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Create and connect to Firecrawl MCP client
    console.log('[Scrape API] Creating Firecrawl MCP client...');
    firecrawlClient = await createFirecrawlClient();

    // Get Firecrawl tools
    console.log('[Scrape API] Fetching Firecrawl tools...');
    const tools = await firecrawlClient.getTools();

    if (!tools || Object.keys(tools).length === 0) {
      throw new Error('No tools available from Firecrawl MCP server');
    }

    console.log(
      '[Scrape API] Available tools:',
      Object.keys(tools).join(', ')
    );

    // Create prompt for the AI
    const userPrompt =
      prompt ||
      `Scrape the following URL and provide a concise summary of its content: ${url}`;

    console.log('[Scrape API] Generating response with AI...');

    // Use AI SDK with Firecrawl tools
    const result = await generateText({
      model: openai('gpt-4o'),
      tools,
      prompt: userPrompt,
    });

    console.log('[Scrape API] Response generated successfully');

    // Return the AI-generated response
    return NextResponse.json({
      success: true,
      response: result.text,
      usage: result.usage,
      finishReason: result.finishReason,
    });
  } catch (error) {
    console.error('[Scrape API] Error:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  } finally {
    // Clean up: close the Firecrawl client connection
    if (firecrawlClient) {
      try {
        await firecrawlClient.close();
        console.log('[Scrape API] Firecrawl client closed');
      } catch (error) {
        console.error('[Scrape API] Error closing client:', error);
      }
    }
  }
}

/**
 * GET /api/scrape
 *
 * Health check endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Scrape API is running',
    usage: {
      method: 'POST',
      body: {
        url: 'https://example.com',
        prompt: 'Optional custom prompt',
      },
    },
  });
}
