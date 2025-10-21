/**
 * Firecrawl MCP Client
 *
 * SSE-based MCP client for connecting to Firecrawl's hosted MCP server.
 * Provides web scraping, crawling, mapping, and search capabilities.
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import type { Tool } from 'ai';
import type { MCPClient, MCPTool } from '../types';
import {
  validateEnvVars,
  convertMCPToolsToAISDKTools,
  formatMCPError,
} from '../utils';

/**
 * Firecrawl MCP Server SSE endpoint
 */
const FIRECRAWL_SSE_ENDPOINT = 'https://mcp.firecrawl.dev/sse';

/**
 * Firecrawl MCP Client class
 * Implements the MCPClient interface for Firecrawl's hosted MCP server
 */
export class FirecrawlMCPClient implements MCPClient {
  public readonly name = 'firecrawl';

  private client: Client | null = null;
  private transport: SSEClientTransport | null = null;
  private apiKey: string;
  private connected = false;

  /**
   * Create a new Firecrawl MCP client
   *
   * @param apiKey - Firecrawl API key (from FIRECRAWL_API_KEY env var)
   */
  constructor(apiKey: string) {
    validateEnvVars({ FIRECRAWL_API_KEY: apiKey });
    this.apiKey = apiKey;
  }

  /**
   * Connect to the Firecrawl MCP server via SSE
   */
  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    try {
      // Create SSE transport with API key authentication
      const url = new URL(FIRECRAWL_SSE_ENDPOINT);

      this.transport = new SSEClientTransport(url, {
        // Pass API key in requestInit headers (for POST requests)
        requestInit: {
          headers: {
            'x-api-key': this.apiKey,
          },
        },
      });

      // Create MCP client
      this.client = new Client(
        {
          name: 'firecrawl-client',
          version: '1.0.0',
        },
        {
          capabilities: {
            tools: {},
          },
        }
      );

      // Connect client to transport
      await this.client.connect(this.transport);
      this.connected = true;

      console.log('[Firecrawl MCP] Connected to Firecrawl MCP server');
    } catch (error) {
      this.connected = false;
      throw new Error(formatMCPError('connection', error));
    }
  }

  /**
   * Get available tools from Firecrawl MCP server
   * Returns tools in AI SDK Tool format
   */
  async getTools(): Promise<Record<string, Tool>> {
    if (!this.connected || !this.client) {
      await this.connect();
    }

    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      // List available tools from MCP server
      const response = await this.client.listTools();

      if (!response.tools || response.tools.length === 0) {
        console.warn('[Firecrawl MCP] No tools available from server');
        return {};
      }

      console.log(
        `[Firecrawl MCP] Found ${response.tools.length} tools:`,
        response.tools.map((t) => t.name).join(', ')
      );

      // Convert MCP tools to AI SDK format
      const mcpTools = response.tools as MCPTool[];
      const executeFactory = (toolName: string) => async (args: any) => {
        return this.executeTool(toolName, args);
      };

      return convertMCPToolsToAISDKTools(mcpTools, executeFactory);
    } catch (error) {
      throw new Error(formatMCPError('listTools', error));
    }
  }

  /**
   * Execute a tool on the Firecrawl MCP server
   *
   * @param name - Tool name
   * @param args - Tool arguments
   * @returns Tool execution result
   */
  async executeTool(name: string, args: any): Promise<any> {
    if (!this.connected || !this.client) {
      await this.connect();
    }

    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      console.log(`[Firecrawl MCP] Executing tool: ${name}`, args);

      const response = await this.client.callTool({
        name,
        arguments: args,
      });

      console.log(`[Firecrawl MCP] Tool ${name} completed successfully`);

      // Return the content from the tool response
      if (response.content && Array.isArray(response.content)) {
        // MCP returns content as an array of content blocks
        // Combine them into a single result
        return response.content.map((block: any) => {
          if (block.type === 'text') {
            return block.text;
          }
          return block;
        });
      }

      return response.content;
    } catch (error) {
      console.error(`[Firecrawl MCP] Tool ${name} failed:`, error);
      throw new Error(formatMCPError(`tool execution (${name})`, error));
    }
  }

  /**
   * Close the connection to Firecrawl MCP server
   */
  async close(): Promise<void> {
    if (!this.connected) {
      return;
    }

    try {
      if (this.client) {
        await this.client.close();
        this.client = null;
      }

      if (this.transport) {
        await this.transport.close();
        this.transport = null;
      }

      this.connected = false;
      console.log('[Firecrawl MCP] Disconnected from Firecrawl MCP server');
    } catch (error) {
      throw new Error(formatMCPError('disconnect', error));
    }
  }

  /**
   * Check if client is connected
   */
  isConnected(): boolean {
    return this.connected;
  }
}

/**
 * Create and connect to Firecrawl MCP client
 *
 * @param apiKey - Optional API key (defaults to process.env.FIRECRAWL_API_KEY)
 * @returns Connected Firecrawl MCP client
 */
export async function createFirecrawlClient(
  apiKey?: string
): Promise<FirecrawlMCPClient> {
  const key = apiKey || process.env.FIRECRAWL_API_KEY;

  if (!key) {
    throw new Error(
      'FIRECRAWL_API_KEY is required. Set it in .env.local or pass it as a parameter.'
    );
  }

  const client = new FirecrawlMCPClient(key);
  await client.connect();

  return client;
}

/**
 * Get Firecrawl tools for use with AI SDK
 * Convenience function that creates a client and returns tools
 *
 * @param apiKey - Optional API key (defaults to process.env.FIRECRAWL_API_KEY)
 * @returns AI SDK compatible tools
 */
export async function getFirecrawlTools(
  apiKey?: string
): Promise<Record<string, Tool>> {
  const client = await createFirecrawlClient(apiKey);
  return client.getTools();
}
