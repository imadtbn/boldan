/**
 * @fileoverview القالب الأساسي الدلالي لكل صفحات موسوعة «بلدان» (RTL، SEO، JSON-LD، Critical CSS).
 */
import { escapeHtml } from '../src/lib/format.js';

/**
 * توليد HTML الكامل للصفحة.
 * @param {object} opts
 * @returns {string}
 */
export function renderLayout({
  title,
  description,
  canonicalUrl,
  basePath,
  siteUrl,
  ogImage,
  ogType = 'website',
  robots = 'index, follow',
  criticalCss,
  cssHref,
  jsModules = [],
  jsonLd = [],
  currentPath = '/',
  bodyHtml
}) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeCanonical = escapeHtml(canonicalUrl);
  const safeOgImage = escapeHtml(ogImage);

  const ldScripts = jsonLd
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n  ');

  const moduleScripts = jsModules
    .map((src) => `<script type="module" src="${escapeHtml(basePath + src)}"></script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  <meta name="robots" content="${escapeHtml(robots)}">
  <link rel="canonical" href="${safeCanonical}">

  <!-- Open Graph / Twitter Cards -->
  <meta property="og:locale" content="ar_AR">
  <meta property="og:site_name" content="بلدان">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:url" content="${safeCanonical}">
  <meta property="og:image" content="${safeOgImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeOgImage}">
  <meta name="theme-color" content="#0f4c81">

  <style>${criticalCss}</style>
  <link rel="stylesheet" href="${escapeHtml(basePath + cssHref)}">
  ${ldScripts}
</head>
<body id="top">
  <a class="skip-link" href="#main-content">تخطي إلى المحتوى الرئيسي</a>

  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="${escapeHtml(basePath)}" aria-label="بلدان — الصفحة الرئيسية">
        <span class="brand__mark" aria-hidden="true">ب</span>
        <span>بلدان</span>
      </a>

      <nav class="site-nav" aria-label="التنقل الرئيسي">
        <a class="site-nav__link" href="${escapeHtml(basePath)}"${currentPath === '/' ? ' aria-current="page"' : ''}>الرئيسية</a>
        <a class="site-nav__link" href="${escapeHtml(basePath)}countries/algeria/"${currentPath === '/countries/algeria/' ? ' aria-current="page"' : ''}>الجزائر (نموذج)</a>
        <a class="site-nav__link" href="${escapeHtml(basePath)}#continents">القارات</a>
        <a class="site-nav__link" href="${escapeHtml(basePath)}#editorial-policy">منهجية التحرير</a>
        <button type="button" class="btn btn--ghost" data-theme-toggle aria-pressed="false" aria-label="تبديل المظهر الفاتح والداكن">الوضع الداكن</button>
      </nav>
    </div>
  </header>

  <main id="main-content" tabindex="-1">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container site-footer__grid">
      <div class="stack-sm">
        <strong style="color: var(--color-text); font-size: var(--text-lg);">موسوعة بلدان</strong>
        <p>موسوعة عربية مستقلة لدول العالم، تلتزم بالدقة والحياد وتوثيق كل رقم بمصدره وتاريخ التحقق منه.</p>
      </div>
      <div class="stack-sm">
        <strong style="color: var(--color-text);">أقسام الموسوعة</strong>
        <ul class="site-footer__links">
          <li><a href="${escapeHtml(basePath)}">الصفحة الرئيسية</a></li>
          <li><a href="${escapeHtml(basePath)}countries/algeria/">دليل الجزائر الكامل</a></li>
          <li><a href="${escapeHtml(basePath)}#continents">تصفح حسب القارة</a></li>
        </ul>
      </div>
      <div class="stack-sm">
        <strong style="color: var(--color-text);">الشفافية والمصادر</strong>
        <ul class="site-footer__links">
          <li><a href="${escapeHtml(basePath)}#editorial-policy">السياسة التحريرية (معيار الأمم المتحدة 193+2)</a></li>
          <li>المصادر المعتمدة: World Bank، UNDP، CIA World Factbook، Natural Earth.</li>
          <li>الرابط الرسمي: <bdi><a href="${escapeHtml(siteUrl)}" rel="noopener noreferrer">${escapeHtml(siteUrl)}</a></bdi></li>
        </ul>
      </div>
    </div>
  </footer>

  <a class="btn back-to-top" href="#top" aria-label="العودة إلى أعلى الصفحة" data-no-print>↑ الأعلى</a>
  ${moduleScripts}
</body>
</html>
`;
}
