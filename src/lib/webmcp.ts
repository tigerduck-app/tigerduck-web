/**
 * Lets an AI agent in the reader's own browser list this site's pages and read one, instead of taking the page apart
 * (https://webmachinelearning.github.io/webmcp). Browsers without it do nothing here.
 */
import { getLocale } from '@/lib/locale';
import { markdownPath, readMarkdown } from '@/lib/markdown';

interface Tool {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: { url: string }) => Promise<string>;
}

const tools: Tool[] = [
  {
    name: 'list_pages',
    description: 'List the pages of the TigerDuck website with their addresses and what each one is about, as Markdown.',
    inputSchema: { type: 'object', properties: {} },
    execute: () => readMarkdown('/llms.txt'),
  },
  {
    name: 'read_page',
    description: 'Read one page of the TigerDuck website as Markdown.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'An address from list_pages.' } },
      required: ['url'],
    },
    execute: async ({ url }) => {
      const { origin, pathname } = new URL(url, window.location.origin);
      if (origin !== window.location.origin) throw new Error(`Not a page of ${window.location.host}: ${url}`);
      // With the origin again: a path of two slashes would be another host.
      return readMarkdown(origin + (/\.\w+$/.test(pathname) ? pathname : markdownPath(pathname, getLocale())));
    },
  },
];

interface Registry {
  registerTool?: (tool: object) => unknown;
}

export function registerTools(): void {
  const { toolManager } = window as { toolManager?: Registry };
  // Chrome still has the draft's former shape.
  const { modelContext } = document as { modelContext?: Registry };
  const register = async ({ name, description, inputSchema, execute }: Tool) => {
    const outputSchema = { type: 'string' };
    if (toolManager?.registerTool) {
      await toolManager.registerTool({
        name,
        execute,
        naturalLanguageProperties: { description, inputSchema, outputSchema, annotations: { effectHint: 'none' } },
      });
    } else {
      await modelContext?.registerTool?.({ name, description, inputSchema, annotations: { readOnlyHint: true }, execute });
    }
  };
  for (const tool of tools) void register(tool).catch((error) => console.warn(error));
}
