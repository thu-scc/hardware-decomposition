import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const file = path => new URL(path, root);
const read = path => readFileSync(file(path), 'utf8');
const json = path => JSON.parse(read(path));
const embed = (path, type) => `data:${type};base64,${readFileSync(file(path)).toString('base64')}`;
const output = 'supermicro-training.html';
const revision = 'v' + json('package.json').version.replace(/^(\d+\.\d+)\.0$/, '$1');

function thumbnails() {
  const keys = json('src/ui/thumbs.json');
  const images = Object.fromEntries(keys.map(key => [
    key, embed(`assets/thumbnails/${key}.webp`, 'image/webp'),
  ]));
  return '// Offline thumbnails rendered from the same training geometry.\n' +
    `const modelThumbs=${JSON.stringify(images)};\n`;
}

// The original scripts share one module scope. Preserve declaration order and
// the section names used to locate each source file in an offline build.
const entries = json('src/entry.json');
if (new Set(entries).size !== entries.length) throw new Error('Duplicate source entry');
const script = entries.map(path => {
  const name = basename(path).split('.')[0];
  const code = path === 'ui/thumbs.json' ? thumbnails() : read('src/' + path);
  return `\n// RackLab / ${name}\n${code}`;
}).join('\n');
execFileSync(process.execPath, ['--input-type=module', '--check'], {
  input: script, stdio: ['pipe', 'inherit', 'inherit'],
});

// Restore the compact base stylesheet while keeping rule boundaries in source.
const base = read('src/styles/base.css').trimEnd().replaceAll('}\n', '}')
  .replace(/url\(\.\.\/\.\.\/assets\/fonts\/([\w-]+\.woff2)\)/g,
    (_, font) => `url(${embed('assets/fonts/' + font, 'font/woff2')})`);
const fields = {
  JS: script,
  CSS: base + '\n' + read('src/styles/training.css'),
  REVISION: revision,
};
const html = read('src/template.html').replace(/###(\w+)###/g, (_, key) => {
  if (!Object.hasOwn(fields, key)) throw new Error('Unknown template field ' + key);
  return fields[key];
});
if ((html.match(/<\/script\s*>/gi) || []).length !== 1 || !html.includes(script)) {
  throw new Error('Invalid inline module in HTML template');
}

if (process.argv.includes('--check')) {
  if (read(output) !== html) throw new Error(output + ' is out of date. Run npm run build.');
} else {
  writeFileSync(file(output), html);
}
console.log(revision, output, createHash('sha256').update(html).digest('hex'));
