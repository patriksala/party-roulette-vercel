import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const read = (file) => readFileSync(join(dist, file), 'utf8');
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, '/');
for (const icon of manifest.icons) {
  assert.ok(existsSync(join(dist, icon.src.replace(/^\//, ''))), icon.src);
}
const html = read('index.html');
assert.match(html, /manifest\.webmanifest/);
assert.match(html, /registerSW\.js/);
const sw = read('sw.js');
for (const file of readdirSync(join(dist, 'src/assets/images'))) {
  assert.ok(sw.includes('src/assets/images/' + file), 'Missing offline image: ' + file);
}
const bundles = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.js'));
assert.ok(bundles.length > 0);
for (const file of bundles) {
  const bundle = read('assets/' + file);
  assert.doesNotMatch(bundle, /\/api\/cards\/(generate|translate)/);
}
assert.ok(!existsSync(join(dist, 'server.mjs')));
assert.ok(!existsSync('server.ts'));
console.log('PASS: static build, standalone PWA manifest, icons, offline images, no AI routes/server.');
