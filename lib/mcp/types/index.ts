/**
 * MCP (Model Context Protocol) Type Definitions
 *
 * These types define the structure for MCP clients, tools, and responses.
 */

import type { Tool } from 'ai';

/**
 * Configuration for an MCP client
 */
export interface MCPClientConfig {
  /**
   * Name identifier for the MCP client
   */
  name: string;

  /**
   * API key or authentication token
   */
  apiKey?: string;

  /**
   * Transport type (sse or stdio)
   */
  transport: 'sse' | 'stdio';

  /**
   * SSE endpoint URL (required for SSE transport)
   */
  sseUrl?: string;

  /**
   * Command to run (required for stdio transport)
   */
  command?: string;

  /**
   * Command arguments (for stdio transport)
   */
  args?: string[];

  /**
   * Environment variables to pass to the client
   */
  env?: Record<string, string>;
}

/**
 * MCP Tool definition from the MCP server
 */
export interface MCPTool {
  name: string;
  description?: string;
  inputSchema: {
    type: 'object';
    properties?: Record<string, any>;
    required?: string[];
  };
}

/**
 * MCP Client interface
 */
export interface MCPClient {
  /**
   * Client name
   */
  name: string;

  /**
   * Connect to the MCP server
   */
  connect(): Promise<void>;

  /**
   * Get available tools from the MCP server
   * Returns tools in AI SDK Tool format
   */
  getTools(): Promise<Record<string, Tool>>;

  /**
   * Execute a tool
   */
  executeTool(name: string, args: any): Promise<any>;

  /**
   * Close the connection
   */
  close(): Promise<void>;

  /**
   * Check if client is connected
   */
  isConnected(): boolean;
}

/**
 * Result from tool execution
 */
export interface ToolExecutionResult {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * Firecrawl-specific tool parameters
 */
export interface FirecrawlScrapeParams {
  url: string;
  formats?: Array<'markdown' | 'html' | 'rawHtml' | 'screenshot' | 'links'>;
  onlyMainContent?: boolean;
  includeTags?: string[];
  excludeTags?: string[];
  headers?: Record<string, string>;
  waitFor?: number;
  timeout?: number;
}

export interface FirecrawlCrawlParams {
  url: string;
  maxDepth?: number;
  limit?: number;
  allowBackwardLinks?: boolean;
  allowExternalLinks?: boolean;
  ignoreSitemap?: boolean;
  includePaths?: string[];
  excludePaths?: string[];
  scrapeOptions?: Partial<FirecrawlScrapeParams>;
}

export interface FirecrawlMapParams {
  url: string;
  search?: string;
  ignoreSitemap?: boolean;
  includeSubdomains?: boolean;
  limit?: number;
}

export interface FirecrawlSearchParams {
  query: string;
  limit?: number;
  lang?: string;
  country?: string;
  scrapeOptions?: Partial<FirecrawlScrapeParams>;
}
