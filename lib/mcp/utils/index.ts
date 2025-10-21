/**
 * MCP Utility Functions
 *
 * Helper functions for MCP client operations and tool conversions.
 */

import { jsonSchema, type Tool } from 'ai';
import type { MCPTool } from '../types';

/**
 * Convert MCP tool schema to AI SDK Tool format
 *
 * @param mcpTool - MCP tool definition
 * @param execute - Function to execute the tool
 * @returns AI SDK compatible Tool
 */
export function convertMCPToolToCoreTool(
  mcpTool: MCPTool,
  execute: (args: any) => Promise<any>
): Tool {
  return {
    description: mcpTool.description || `Execute ${mcpTool.name}`,
    inputSchema: jsonSchema(mcpTool.inputSchema as any),
    execute,
  };
}

/**
 * Convert multiple MCP tools to AI SDK Tool format
 *
 * @param mcpTools - Array of MCP tool definitions
 * @param executeFactory - Factory function that creates execute function for each tool
 * @returns Record of AI SDK compatible Tools
 */
export function convertMCPToolsToAISDKTools(
  mcpTools: MCPTool[],
  executeFactory: (toolName: string) => (args: any) => Promise<any>
): Record<string, Tool> {
  const tools: Record<string, Tool> = {};

  for (const mcpTool of mcpTools) {
    tools[mcpTool.name] = convertMCPToolToCoreTool(
      mcpTool,
      executeFactory(mcpTool.name)
    );
  }

  return tools;
}

/**
 * Validate required environment variables
 *
 * @param vars - Object mapping variable names to their values
 * @throws Error if any required variable is missing
 */
export function validateEnvVars(vars: Record<string, string | undefined>): void {
  const missing = Object.entries(vars)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

/**
 * Create SSE URL with API key as query parameter
 *
 * @param baseUrl - Base SSE URL
 * @param apiKey - API key for authentication
 * @returns Complete SSE URL with authentication
 */
export function createSSEUrl(baseUrl: string, apiKey: string): string {
  const url = new URL(baseUrl);
  url.searchParams.set('apiKey', apiKey);
  return url.toString();
}

/**
 * Safe JSON parse with error handling
 *
 * @param json - JSON string to parse
 * @param defaultValue - Default value if parsing fails
 * @returns Parsed object or default value
 */
export function safeJSONParse<T>(json: string, defaultValue: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * Format error message for MCP operations
 *
 * @param operation - Operation that failed
 * @param error - Error object
 * @returns Formatted error message
 */
export function formatMCPError(operation: string, error: unknown): string {
  if (error instanceof Error) {
    return `MCP ${operation} failed: ${error.message}`;
  }
  return `MCP ${operation} failed: ${String(error)}`;
}

/**
 * Retry a function with exponential backoff
 *
 * @param fn - Async function to retry
 * @param maxRetries - Maximum number of retry attempts
 * @param initialDelay - Initial delay in ms
 * @returns Promise that resolves with function result
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000
): Promise<T> {
  let lastError: unknown;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
