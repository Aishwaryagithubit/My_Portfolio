import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

/**
 * Pages of the site. Each is a real HTML file, so the site works on any static host
 * (Vercel, Render, GitHub Pages, Netlify…).
 */
const pages: Record<string, string> = {
  home: 'index.html',
  products: 'products/index.html',
  product: 'products/item/index.html',
  services: 'services/index.html',
  workshops: 'workshops/index.html',
  gallery: 'gallery/index.html',
  entry: 'gallery/entry/index.html',
  links: 'links/index.html',
  about: 'about/index.html',
  contact: 'contact/index.html',
  admin: 'admin/index.html',
  notfound: '404.html',
};

/** Injects the shared header/footer partials and marks the active nav link at build time. */
function partials(): Plugin {
  const nav = [
    ['/', 'Home'],
    ['/products/', 'Products'],
    ['/services/', 'Services'],
    ['/links/', 'Links'],
    ['/gallery/', 'Gallery'],
    ['/about/', 'About'],
    ['/contact/', 'Contact'],
  ];
  return {
    name: 'partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const path = '/' + ctx.path.replace(/^\//, '').replace(/index\.html$/, '');
        const active = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));
        const links = nav.map(([h, l]) => `<a href="${h}"${active(h) ? ' aria-current="page"' : ''}>${l}</a>`).join('');
        const header = readFileSync(resolve(__dirname, 'src/partials/header.html'), 'utf8').replaceAll(
          '{{NAV}}',
          links,
        );
        const footer = readFileSync(resolve(__dirname, 'src/partials/footer.html'), 'utf8').replace(
          '{{FOOTNAV}}',
          [...nav, ['/workshops/', 'Workshops']].map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join(''),
        );
        return html.replace('<!--HEADER-->', header).replace('<!--FOOTER-->', footer);
      },
    },
  };
}

export default defineConfig({
  plugins: [partials()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(__dirname, v)])) },
  },
});
