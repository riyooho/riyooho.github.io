import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('the deploy workflow also checks pull requests and deploys only from a push', () => {
  const workflow = read('.github/workflows/deploy.yml');
  assert.ok(workflow.includes('pull_request'));
  assert.ok(workflow.includes("if: github.event_name == 'push'"));
  assert.ok(!workflow.includes('Show debug logs'), 'it rebuilds the whole site after deploying');
});

test('the head points only at files that exist', () => {
  const head = read('src/components/Head.astro');
  const sitemapOn = /^\s*sitemap\(\)/m.test(read('astro.config.mjs'));
  const paths = [...head.matchAll(/(?:href|src)="(\/[^"]+)"/g)].map((m) => m[1]);
  paths.push(head.match(/defaultImage: '([^']+)'/)[1]);
  for (const p of paths) {
    if (p === '/sitemap-index.xml') assert.ok(sitemapOn, 'the sitemap link needs the sitemap integration');
    else assert.ok(existsSync(new URL('public' + p, root)), `${p} is not in public/`);
  }
  assert.ok(!head.includes('@yourhandle'), 'placeholder Twitter handle');
});

test('no stray empty files, and package.json says which Node it needs', () => {
  assert.ok(!existsSync(new URL('src/index.astro.txt', root)));
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.engines?.node, '>=20');
  assert.ok(!('@astrojs/mdx' in pkg.dependencies), 'there are no .mdx files');
});

test('the project page renders markdown only when there is no deck', () => {
  const page = read('src/pages/projects/[slug].astro');
  assert.ok(!/const \{ Content \} = await project\.render\(\);/.test(page));
});

test('the contact page and the old template are gone', () => {
  for (const p of ['src/pages/contact/index.astro', 'src/components/Navbar.astro', 'src/components/Footer.astro', 'src/layouts/BaseLayout.astro', 'src/styles/global.css', 'tailwind.config.mjs']) {
    assert.ok(!existsSync(new URL(p, root)), `${p} should be deleted`);
  }
  const deps = JSON.parse(read('package.json')).dependencies;
  assert.ok(!('tailwindcss' in deps) && !('@astrojs/tailwind' in deps));
});

test('nothing links to the removed contact page', () => {
  for (const p of ['src/components/PageBar.astro', 'src/pages/projects/[slug].astro', 'src/components/ProfileBox.astro']) {
    assert.ok(!read(p).includes('/contact'), `${p} still links to /contact`);
  }
});
