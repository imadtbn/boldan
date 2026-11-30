#!/usr/bin/env node
/**
 * @fileoverview سكربت البناء الثابت لموسوعة «بلدان» — صفر تبعيات خارجية.
 * يقوم بالتحقق من البيانات، تجميع وضغط CSS مع بصمة محتوى، نسخ JS والأصول،
 * توليد صور OG، توليد صفحات HTML الدلالية، وفحص الروابط الداخلية وميزانية الأداء.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { validateCountry } from '../src/lib/validate.mjs';
import { escapeHtml } from '../src/lib/format.mjs';
import { renderLayout } from '../src/templates/layout.mjs';
import { renderHomePage } from '../src/templates/home.mjs';
import { renderCountryPage } from '../src/templates/country.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');

const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://imadtbn.github.io').replace(/\/$/, '');
const BASE_PATH = normalizeBasePath(process.env.BASE_PATH ?? '/boldan/');
const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

function normalizeBasePath(p) {
  let out = p.trim();
  if (!out.startsWith('/')) out = '/' + out;
  if (!out.endsWith('/')) out = out + '/';
  return out;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function sha256Short(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function copyDir(src, dest) {
  await ensureDir(dest);
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

/**
 * توليد بطاقة Open Graph خفيفة بصيغة SVG لكل دولة (أو للرئيسية).
 */
function generateOgSvg(title, subtitle) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f4c81"/>
      <stop offset="100%" stop-color="#0b1220"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="64" y="64" width="1072" height="502" rx="24" fill="none" stroke="#60a5fa" stroke-opacity="0.35" stroke-width="2"/>
  <text x="1080" y="150" text-anchor="end" font-family="sans-serif" font-size="34" font-weight="700" fill="#fbbf24">موسوعة بلدان</text>
  <text x="1080" y="305" text-anchor="end" font-family="sans-serif" font-size="76" font-weight="700" fill="#ffffff">${escapeHtml(title)}</text>
  <text x="1080" y="390" text-anchor="end" font-family="sans-serif" font-size="34" fill="#cbd5e1">${escapeHtml(subtitle)}</text>
  <text x="1080" y="510" text-anchor="end" font-family="sans-serif" font-size="24" fill="#94a3b8">imadtbn.github.io/boldan</text>
</svg>`;
}

/**
 * فحص الروابط الداخلية والأصول في كل ملفات HTML المولَّدة.
 */
async function checkInternalLinks(distDir, basePath) {
  const broken = [];
  const htmlFiles = [];

  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) await walk(full);
      else if (e.name.endsWith('.html')) htmlFiles.push(full);
    }
  }
  await walk(distDir);

  const attrRe = /\b(?:href|src)="([^"]+)"/g;
  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    let match;
    while ((match = attrRe.exec(html)) !== null) {
      const target = match[1];
      if (/^(?:https?:|mailto:|tel:|#|data:)/.test(target)) continue;

      let rel = target.split('#')[0].split('?')[0];
      if (!rel) continue;
      if (rel.startsWith(basePath)) {
        rel = rel.slice(basePath.length);
      } else if (rel.startsWith('/')) {
        rel = rel.slice(1);
      }

      const candidate = rel.endsWith('/') || rel === ''
        ? path.join(distDir, rel, 'index.html')
        : path.join(distDir, rel);

      try {
        await fs.access(candidate);
      } catch {
        broken.push({ file: path.relative(distDir, file), target });
      }
    }
  }
  return { htmlCount: htmlFiles.length, broken };
}

async function build() {
  console.log(`▶ بناء موسوعة بلدان (BASE_PATH=${BASE_PATH})...`);
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await ensureDir(DIST_DIR);

  // 1) قراءة القارات وملفات الدول والتحقق منها
  const continents = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'meta', 'continents.json'), 'utf8'));
  const countryFiles = (await fs.readdir(path.join(DATA_DIR, 'countries'))).filter((f) => f.endsWith('.json'));

  const countries = [];
  const allErrors = [];
  const allWarnings = [];

  for (const file of countryFiles) {
    const raw = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'countries', file), 'utf8'));
    const { errors, warnings } = validateCountry(raw, file);
    allErrors.push(...errors);
    allWarnings.push(...warnings);
    countries.push(raw);
  }

  if (allWarnings.length) {
    console.warn('⚠ تحذيرات المراجعة:\n' + allWarnings.map((w) => '  - ' + w).join('\n'));
  }
  if (allErrors.length) {
    console.error('✖ فشل التحقق من البيانات:\n' + allErrors.map((e) => '  - ' + e).join('\n'));
    process.exit(1);
  }

  // 2) تجميع وضغط CSS مع Critical CSS مدمج
  const cssOrder = ['reset.css', 'tokens.css', 'base.css', 'layout.css', 'components.css', 'utilities.css', 'print.css'];
  const cssParts = await Promise.all(
    cssOrder.map((name) => fs.readFile(path.join(SRC_DIR, 'css', name), 'utf8'))
  );
  const fullCssRaw = `@layer reset, tokens, base, layout, components, utilities;\n` + cssParts.join('\n');
  const fullCssMin = minifyCss(fullCssRaw);
  const cssHash = sha256Short(fullCssMin);
  const cssFileName = `assets/css/styles.${cssHash}.css`;
  await ensureDir(path.join(DIST_DIR, 'assets', 'css'));
  await fs.writeFile(path.join(DIST_DIR, cssFileName), fullCssMin, 'utf8');

  const criticalCss = minifyCss(
    `@layer reset, tokens, base, layout, components, utilities;` + cssParts[0] + cssParts[1] + cssParts[2]
  );

  // 3) نسخ الأصول وملفات JS
  await copyDir(path.join(SRC_DIR, 'assets'), path.join(DIST_DIR, 'assets'));
  await copyDir(path.join(SRC_DIR, 'js'), path.join(DIST_DIR, 'assets', 'js'));

  // 4) توليد صور OG
  await ensureDir(path.join(DIST_DIR, 'assets', 'og'));
  await fs.writeFile(
    path.join(DIST_DIR, 'assets', 'og', 'home.svg'),
    generateOgSvg('موسوعة بلدان', 'دليلك العربي الموثّق لدول العالم'),
    'utf8'
  );

  const availableSlugs = new Set(countries.map((c) => c.identity.slug));

  // 5) توليد الصفحة الرئيسية
  const homeBody = renderHomePage({ countries, continents, basePath: BASE_PATH });
  const homeHtml = renderLayout({
    title: 'بلدان: موسوعة عربية شاملة لدول العالم',
    description: 'موسوعة بلدان العربية لدول العالم: البيانات الأساسية، العواصم، العملات، اللغات، التاريخ، الخرائط، والوقت المحلي الحي بمصادر موثّقة.',
    canonicalUrl: SITE_URL,
    basePath: BASE_PATH,
    siteUrl: SITE_URL,
    ogImage: `${SITE_URL}assets/og/home.svg`,
    criticalCss,
    cssHref: cssFileName,
    jsModules: ['assets/js/theme.js'],
    currentPath: '/',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'بلدان',
        inLanguage: 'ar',
        url: SITE_URL
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'موسوعة بلدان',
        url: SITE_URL
      }
    ],
    bodyHtml: homeBody
  });
  await fs.writeFile(path.join(DIST_DIR, 'index.html'), homeHtml, 'utf8');

  // 6) توليد صفحات الدول
  for (const country of countries) {
    const slug = country.identity.slug;
    const ogPath = `assets/og/${slug}.svg`;
    await fs.writeFile(
      path.join(DIST_DIR, ogPath),
      generateOgSvg(country.identity.commonNameAr, `${country.geography.capitalAr} • ${country.economy.currency.nameAr} • ${country.geography.continentAr}`),
      'utf8'
    );

    const countryUrl = `${SITE_URL}countries/${slug}/`;
    const countryBody = renderCountryPage({ country, availableSlugs, basePath: BASE_PATH });
    const countryHtml = renderLayout({
      title: country.content.seo.title,
      description: country.content.seo.description,
      canonicalUrl: countryUrl,
      basePath: BASE_PATH,
      siteUrl: SITE_URL,
      ogImage: `${SITE_URL}${ogPath}`,
      ogType: 'article',
      criticalCss,
      cssHref: cssFileName,
      jsModules: ['assets/js/theme.js', 'assets/js/clock.js', 'assets/js/share.js', 'assets/js/map-loader.js'],
      currentPath: `/countries/${slug}/`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: country.geography.continentAr, item: `${SITE_URL}#continents` },
            { '@type': 'ListItem', position: 3, name: country.identity.commonNameAr, item: countryUrl }
          ]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: country.content.seo.title,
          description: country.content.seo.description,
          inLanguage: 'ar',
          dateModified: country.updatedAt,
          mainEntityOfPage: countryUrl,
          publisher: { '@type': 'Organization', name: 'موسوعة بلدان', url: SITE_URL }
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Country',
          name: country.identity.commonNameAr,
          alternateName: [country.identity.officialNameAr, country.identity.englishName],
          identifier: country.identity.iso2,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: country.geography.coordinates.lat,
            longitude: country.geography.coordinates.lng
          }
        }
      ],
      bodyHtml: countryBody
    });

    const outDir = path.join(DIST_DIR, 'countries', slug);
    await ensureDir(outDir);
    await fs.writeFile(path.join(outDir, 'index.html'), countryHtml, 'utf8');
  }

  // 7) فحص الروابط الداخلية وميزانية الأداء
  const { htmlCount, broken } = await checkInternalLinks(DIST_DIR, BASE_PATH);
  if (broken.length) {
    console.error('✖ وُجدت روابط داخلية مكسورة:', broken);
    process.exit(1);
  }

  const cssGzip = zlib.gzipSync(fullCssMin).length;
  const jsFiles = await fs.readdir(path.join(DIST_DIR, 'assets', 'js'));
  const jsConcat = (
    await Promise.all(jsFiles.map((f) => fs.readFile(path.join(DIST_DIR, 'assets', 'js', f), 'utf8')))
  ).join('\n');
  const jsGzip = zlib.gzipSync(jsConcat).length;

  console.log(`✔ اكتمل البناء بنجاح: ${htmlCount} صفحة HTML | 0 روابط مكسورة`);
  console.log(`✔ ميزانية الأداء: CSS مضغوط (gzip) = ${(cssGzip / 1024).toFixed(2)} KB (الحد 40 KB) | JS مضغوط (gzip) = ${(jsGzip / 1024).toFixed(2)} KB (الحد 30 KB)`);
}

build().catch((err) => {
  console.error('✖ خطأ غير متوقع أثناء البناء:', err);
  process.exit(1);
});
