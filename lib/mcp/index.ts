/**
 * MCP (Model Context Protocol) Library
 *
 * Main export file for MCP clients and utilities.
 */

// Export Firecrawl client
export {
  FirecrawlMCPClient,
  createFirecrawlClient,
  getFirecrawlTools,
} from './clients/firecrawl';

// Export types
export type {
  MCPClient,
  MCPClientConfig,
  MCPTool,
  ToolExecutionResult,
  FirecrawlScrapeParams,
  FirecrawlCrawlParams,
  FirecrawlMapParams,
  FirecrawlSearchParams,
} from './types';

// Export utilities
export {
  convertMCPToolToCoreTool,
  convertMCPToolsToAISDKTools,
  validateEnvVars,
  createSSEUrl,
  safeJSONParse,
  formatMCPError,
  retryWithBackoff,
} from './utils';
