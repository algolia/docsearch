// @vitest-environment node
/* eslint-disable max-classes-per-file -- SDK constructors are represented by minimal test doubles. */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { callDocSearchTool } from '../client';

const mocks = vi.hoisted(() => ({
  callTool: vi.fn(),
  close: vi.fn(),
  connect: vi.fn(),
  listTools: vi.fn(),
  transport: vi.fn(),
}));

vi.mock('@modelcontextprotocol/sdk/client/index.js', () => ({
  Client: class {
    callTool = mocks.callTool;
    close = mocks.close;
    connect = mocks.connect;
    listTools = mocks.listTools;
  },
}));

vi.mock('@modelcontextprotocol/sdk/client/streamableHttp.js', () => ({
  StreamableHTTPClientTransport: class {
    constructor(...args: unknown[]) {
      mocks.transport(...args);
    }
  },
}));

beforeEach(() => {
  mocks.connect.mockResolvedValue(undefined);
  mocks.close.mockResolvedValue(undefined);
  mocks.listTools.mockResolvedValue({
    tools: [{ name: 'algolia_docsearch_resolve_docset' }],
  });
  mocks.callTool.mockResolvedValue({
    content: [{ text: 'result', type: 'text' }],
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('callDocSearchTool', () => {
  it('applies request timeouts and closes the client', async () => {
    await callDocSearchTool({
      endpoint: 'https://example.com/mcp',
      toolArguments: { query: 'Next.js' },
      toolName: 'algolia_docsearch_resolve_docset',
    });

    expect(mocks.listTools).toHaveBeenCalledWith(undefined, {
      timeout: 30_000,
    });
    expect(mocks.callTool).toHaveBeenCalledWith(
      {
        arguments: { query: 'Next.js' },
        name: 'algolia_docsearch_resolve_docset',
      },
      undefined,
      { timeout: 30_000 }
    );
    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it('only follows same-origin redirects', async () => {
    await callDocSearchTool({
      endpoint: 'https://example.com/mcp',
      toolArguments: {},
      toolName: 'algolia_docsearch_resolve_docset',
    });

    expect(mocks.transport).toHaveBeenCalledWith(
      new URL('https://example.com/mcp'),
      { redirectPolicy: 'same-origin' }
    );
  });

  it('closes the client when connection fails', async () => {
    mocks.connect.mockRejectedValue(new Error('connection failed'));

    await expect(
      callDocSearchTool({
        endpoint: 'https://example.com/mcp',
        toolArguments: {},
        toolName: 'algolia_docsearch_resolve_docset',
      })
    ).rejects.toThrow('connection failed');

    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it('paginates listTools until the requested tool is found', async () => {
    mocks.listTools
      .mockResolvedValueOnce({
        nextCursor: 'page-2',
        tools: [{ name: 'other_tool' }],
      })
      .mockResolvedValueOnce({
        nextCursor: 'page-3',
        tools: [{ name: 'algolia_docsearch_resolve_docset' }],
      });

    await callDocSearchTool({
      endpoint: 'https://example.com/mcp',
      toolArguments: { query: 'Next.js' },
      toolName: 'algolia_docsearch_resolve_docset',
    });

    expect(mocks.listTools).toHaveBeenCalledTimes(2);
    expect(mocks.listTools).toHaveBeenNthCalledWith(1, undefined, {
      timeout: 30_000,
    });
    expect(mocks.listTools).toHaveBeenNthCalledWith(
      2,
      { cursor: 'page-2' },
      { timeout: 30_000 }
    );
    expect(mocks.callTool).toHaveBeenCalledOnce();
    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it('throws when the tool is not found across paginated listTools results', async () => {
    mocks.listTools
      .mockResolvedValueOnce({
        nextCursor: 'page-2',
        tools: [{ name: 'other_tool_1' }],
      })
      .mockResolvedValueOnce({
        tools: [{ name: 'other_tool_2' }],
      });

    await expect(
      callDocSearchTool({
        endpoint: 'https://example.com/mcp',
        toolArguments: {},
        toolName: 'algolia_docsearch_resolve_docset',
      })
    ).rejects.toThrow(
      'DocSearch MCP tool "algolia_docsearch_resolve_docset" is not available at https://example.com/mcp.'
    );

    expect(mocks.listTools).toHaveBeenCalledTimes(2);
    expect(mocks.callTool).not.toHaveBeenCalled();
    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it('stops paginating if the server repeats a cursor', async () => {
    mocks.listTools
      .mockResolvedValueOnce({
        nextCursor: 'page-2',
        tools: [{ name: 'other_tool_1' }],
      })
      .mockResolvedValueOnce({
        nextCursor: 'page-2',
        tools: [{ name: 'other_tool_2' }],
      });

    await expect(
      callDocSearchTool({
        endpoint: 'https://example.com/mcp',
        toolArguments: {},
        toolName: 'algolia_docsearch_resolve_docset',
      })
    ).rejects.toThrow(
      'DocSearch MCP tool "algolia_docsearch_resolve_docset" is not available at https://example.com/mcp.'
    );

    expect(mocks.listTools).toHaveBeenCalledTimes(2);
    expect(mocks.callTool).not.toHaveBeenCalled();
    expect(mocks.close).toHaveBeenCalledOnce();
  });
});
