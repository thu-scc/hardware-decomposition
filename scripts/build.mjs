import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { Script } from 'node:vm';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const read = path => readFileSync(new URL(path, root), 'utf8');
const json = path => JSON.parse(read(path));
const revision = 'v' + json('package.json').version.replace(/^(\d+\.\d+)\.0$/, '$1');
const files = new Map();

// Return a URL relative to the document, including when hosted below a project path.
function asset(path, content = readFileSync(new URL(path, root))) {
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const { dir, name, ext } = posix.parse(path);
  const url = posix.join(dir, name + '.' + hash + ext);
  files.set(url, content);
  return url;
}

const css = ['base', 'training'].map(name => read('src/styles/' + name + '.css'))
  .join('\n').replace(/url\(["']?\.\.\/\.\.\/(assets\/[\w./-]+)["']?\)/g, (_, path) =>
    'url("' + posix.relative('assets', asset(path)) + '")');
const thumbs = Object.fromEntries(json('src/ui/thumbs.json').map(key => [
  key, asset('assets/thumbnails/' + key + '.webp'),
]));

// Ordered deferred scripts also work over file://. Keep the prebuilt renderer
// in its own cache entry and share only the bindings used by the application.
const bindings = json('src/vendor/exports.json').join(', ');
const vendor = 'const RackLabVendor = (() => {\n"use strict";\n' + read('src/vendor/vendor.js') +
  '\nreturn { ' + bindings + ' };\n})();\n';
const entries = json('src/entry.json');
if (new Set(entries).size !== entries.length) throw new Error('Duplicate source entry');
const app = [
  '(() => {\n"use strict";',
  'const { ' + bindings + ' } = RackLabVendor;',
  'const modelThumbs = ' + JSON.stringify(thumbs) + ';',
  ...entries.map(path => '// RackLab / ' + path + '\n' + read('src/' + path)),
  '})();\n',
].join('\n');
new Script(vendor, { filename: 'vendor.js' });
new Script(app, { filename: 'app.js' });

const fields = {
  REVISION: revision,
  LOGO: asset('assets/images/racklab.svg'),
  GITHUB: asset('assets/images/github.svg'),
  CSS: asset('assets/site.css', css),
  VENDOR: asset('assets/vendor.js', vendor),
  APP: asset('assets/app.js', app),
};
const html = read('src/template.html').replace(/###(\w+)###/g, (_, key) => {
  if (!Object.hasOwn(fields, key)) throw new Error('Unknown template field ' + key);
  return fields[key];
});
for (const url of Object.values(fields)) {
  if (!html.includes(url)) throw new Error('Missing template reference to ' + url);
}
files.set('index.html', html);
files.set('.nojekyll', '');

const checkOnly = process.argv.includes('--check');
if (!checkOnly) {
  rmSync(dist, { recursive: true, force: true });
  for (const [path, content] of files) {
    const target = new URL(path, dist);
    mkdirSync(new URL('.', target), { recursive: true });
    writeFileSync(target, content);
  }
}
console.log(revision, checkOnly ? 'checked' : 'built dist/', files.size, 'files');
