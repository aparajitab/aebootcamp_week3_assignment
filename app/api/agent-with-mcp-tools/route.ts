import { WEB_SCRAPING_SYSTEM_INSTRUCTIONS } from "@/components/agent/web-scraping-prompt";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { createFirecrawlClient } from "@/lib/mcp";

export async function POST(request: NextRequest) {
  // Initialize Firecrawl MCP client
  let firecrawlClient: Awaited<ReturnType<typeof createFirecrawlClient>> | null = null;

  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    // Convert frontend message format to AI SDK format
    const aiMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Connect to Firecrawl MCP server and get tools
    console.log('[Agent MCP] Connecting to Firecrawl MCP server...');
    firecrawlClient = await createFirecrawlClient();
    const firecrawlTools = await firecrawlClient.getTools();
    console.log('[Agent MCP] Firecrawl tools loaded:', Object.keys(firecrawlTools).join(', '));

    const result = await generateText({
      model: openai("gpt-5"),
      system: WEB_SCRAPING_SYSTEM_INSTRUCTIONS,
      messages: aiMessages,
      tools: {
        // OpenAI web search tool
        //web_search: openai.tools.webSearch({
          //searchContextSize: "low",
        //}),
        // Firecrawl MCP tools (scrape, crawl, map, search)
        ...firecrawlTools,
      },
    });

    // Extract and format tool calls from steps
    const toolCalls = result.steps?.flatMap(step =>
      step.toolCalls?.map(toolCall => ({
        type: `tool-${toolCall.toolName}`,
        state: "output-available" as const,
        input: (toolCall as any).args,
        output: (step.toolResults?.find(result =>
          result.toolCallId === toolCall.toolCallId
        ) as any)?.result || (step.toolResults?.find(result =>
          result.toolCallId === toolCall.toolCallId
        ) as any)
      })) || []
    ) || [];

    return NextResponse.json({
      response: result.text,
      sources: result.sources || [],
      toolCalls,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  } finally {
    // Clean up: close the Firecrawl MCP client connection
    if (firecrawlClient) {
      try {
        await firecrawlClient.close();
        console.log('[Agent MCP] Firecrawl client connection closed');
      } catch (error) {
        console.error('[Agent MCP] Error closing Firecrawl client:', error);
      }
    }
  }
}
