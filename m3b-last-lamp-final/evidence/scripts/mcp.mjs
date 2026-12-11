import { createRequire } from 'node:module';
const req = createRequire('/home/user/bazisaz/');
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = req('@modelcontextprotocol/sdk/client/stdio.js');
export async function connect(games) {
  const client = new Client({ name: 'lamp-diag', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['/home/user/bazisaz/server/mcp.mjs', '--games', games], env: process.env, stderr: 'pipe' }));
  let calls = 0, bytes = 0;
  const call = async (name, args = {}) => { calls++; const r = await client.callTool({ name, arguments: args }); const t = r.content.map((c) => c.text ?? '').join('\n'); bytes += t.length; if (r.isError) return { error: t }; try { return JSON.parse(t); } catch { return { text: t }; } };
  return { client, call, stats: () => ({ calls, bytes }) };
}
