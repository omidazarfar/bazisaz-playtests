// Writes index.html from games.json: one card per published game. Run by the publish workflow after each export.
import { readFileSync, writeFileSync } from 'node:fs';

const games = JSON.parse(readFileSync('games.json', 'utf8'));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// A page (kind "page", e.g. the audio audition) has no ZIP or project: just a link to open it.
const card = (g) => (g.kind === 'page'
  ? `<article><h2>${esc(g.title)}</h2><p>${esc(g.about)}</p><p><a href='${esc(g.slug)}/index.html'>Open</a></p>`
    + `<p>${Object.entries(g.links ?? {}).map(([k, v]) => `<a href='${esc(g.slug)}/${esc(v)}'>${esc(k)}</a>`).join(' · ')}</p></article>`
  : `<article><h2>${esc(g.title)}</h2><p>${esc(g.about)}</p><p>Play in ${esc(g.orientation)}.</p>`
  + `<p><a href='${esc(g.slug)}/index.html'>Play game</a> · <a href='${esc(g.slug)}/${esc(g.zip)}'>Download ZIP</a> · <a href='${esc(g.slug)}/project.json'>Editable JSON</a></p>`
  + `<p>${Object.entries(g.links ?? {}).map(([k, v]) => `<a href='${esc(g.slug)}/${esc(v)}'>${esc(k)}</a>`).join(' · ')}</p></article>`);
writeFileSync('index.html', `<!doctype html><html lang='en'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Bazisaz Playtests</title><style>body{background:#191624;color:#eee;font:18px system-ui;max-width:680px;margin:60px auto;padding:24px}a{color:#c6a9ff}article{border:1px solid #625477;border-radius:12px;padding:24px;margin-bottom:24px}</style><h1>Bazisaz Playtests</h1>${games.map(card).join('')}</html>\n`);
console.log(`index.html: ${games.length} games`);
