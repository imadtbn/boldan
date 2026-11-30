/**
 * @fileoverview قالب الصفحة الرئيسية لموسوعة «بلدان».
 */
import { escapeHtml, formatNumberHtml } from '../src/lib/format.js';

/**
 * توليد محتوى الصفحة الرئيسية.
 * @param {{ countries: any[], continents: any[], basePath: string }} ctx
 * @returns {string}
 */
export function renderHomePage({ countries, continents, basePath }) {
  const featuredCards = countries
    .map((c) => {
      const slugUrl = `${basePath}countries/${c.identity.slug}/`;
      return `
      <a class="card country-card" href="${escapeHtml(slugUrl)}">
        <div style="display:flex; align-items:center; gap:var(--space-3);">
          <img class="country-card__flag" src="${escapeHtml(basePath + c.symbols.flagPath)}" alt="${escapeHtml(c.symbols.flagAltAr)}" width="72" height="48" loading="lazy" decoding="async">
          <div>
            <h3 class="card__title">${escapeHtml(c.identity.commonNameAr)}</h3>
            <p class="card__meta">${escapeHtml(c.geography.continentAr)} • العاصمة: ${escapeHtml(c.geography.capitalAr)}</p>
          </div>
        </div>
        <p class="text-sm text-muted">
          السكان: ${formatNumberHtml(c.demographics.population.value)} نسمة • المساحة: ${formatNumberHtml(c.geography.areaKm2.value)} كم² • العملة: ${escapeHtml(c.economy.currency.nameAr)} (<bdi>${escapeHtml(c.economy.currency.code)}</bdi>)
        </p>
      </a>`;
    })
    .join('\n');

  const continentCards = continents
    .map((cont) => {
      const count = countries.filter((c) => c.geography.continentSlug === cont.slug).length;
      return `
      <article class="card stack-sm">
        <h3>${escapeHtml(cont.nameAr)}</h3>
        <p class="text-sm text-muted">${escapeHtml(cont.descriptionAr)}</p>
        <p class="text-xs text-muted">الدول المنشورة حالياً في هذه المرحلة: <bdi>${count}</bdi></p>
      </article>`;
    })
    .join('\n');

  const latestItems = countries
    .map((c) => `<li><a href="${escapeHtml(basePath)}countries/${escapeHtml(c.identity.slug)}/">${escapeHtml(c.identity.commonNameAr)}</a> — آخر تحقق: <bdi>${escapeHtml(c.updatedAt)}</bdi></li>`)
    .join('\n');

  const didYouKnow = countries
    .flatMap((c) => c.content.quickFacts.slice(0, 3).map((fact) => `<li><strong>${escapeHtml(c.identity.commonNameAr)}:</strong> ${escapeHtml(fact)}</li>`))
    .join('\n');

  return `
  <section class="hero" aria-labelledby="hero-title">
    <div class="container hero__inner">
      <h1 id="hero-title">موسوعة بلدان: دليلك العربي الموثّق لدول العالم</h1>
      <p class="hero__subtitle">بيانات أساسية، تاريخ، لغات، عملات، خرائط، ووقت محلي حي لـ <bdi>195</bdi> دولة (193 عضواً في الأمم المتحدة وفلسطين والفاتيكان)، موثّقة بالمصادر وتاريخ آخر تحقق.</p>

      <form class="search-form" role="search" action="${escapeHtml(basePath)}countries/algeria/" method="get" aria-label="البحث السريع في الموسوعة">
        <label class="visually-hidden" for="home-search">ابحث باسم الدولة أو العاصمة أو العملة</label>
        <input id="home-search" class="search-form__input" type="search" name="q" placeholder="جرّب: الجزائر، الجزائر العاصمة، DZD..." autocomplete="off">
        <button type="submit" class="btn btn--primary">استكشف الدولة</button>
      </form>
      <p class="text-sm text-muted">يعمل الموقع بالكامل بدون JavaScript؛ وفي المرحلة 3 سيُفعّل البحث الفوري المطبَّع عربياً عبر فهرس <bdi>search-index.json</bdi>.</p>
    </div>
  </section>

  <section class="section" id="featured-countries" aria-labelledby="featured-title">
    <div class="container stack-md">
      <h2 id="featured-title">دول مميزة</h2>
      <div class="grid grid--2">
        ${featuredCards}
      </div>
    </div>
  </section>

  <section class="section" id="continents" aria-labelledby="continents-title">
    <div class="container stack-md">
      <h2 id="continents-title">تصفح حسب القارة</h2>
      <div class="grid grid--3">
        ${continentCards}
      </div>
    </div>
  </section>

  <section class="section" id="did-you-know" aria-labelledby="dyk-title">
    <div class="container grid grid--2">
      <article class="card stack-sm">
        <h2 id="dyk-title">هل تعلم؟</h2>
        <ul class="stack-sm" style="padding-inline-start: var(--space-5);">
          ${didYouKnow}
        </ul>
      </article>

      <article class="card stack-sm" id="latest-updates">
        <h2>أحدث التحديثات الموثّقة</h2>
        <ul class="stack-sm" style="padding-inline-start: var(--space-5);">
          ${latestItems}
        </ul>
      </article>
    </div>
  </section>

  <section class="section" id="editorial-policy" aria-labelledby="policy-title">
    <div class="container">
      <article class="card stack-sm">
        <h2 id="policy-title">منهجية التحرير والمصادر</h2>
        <p>تعتمد موسوعة «بلدان» معيار الأمم المتحدة (193 دولة عضواً + دولتان مراقبتان هما فلسطين والفاتيكان)، وتُعالج الأقاليم ذات الوضع الخاص أو المتنازع عليه بصياغة محايدة توضّح الوضع القانوني الدولي دون انحياز. كل حقل رقمي أو سياسي متغيّر مقرون بمصدره الرسمي وتاريخ آخر تحقق، ولا تُختلق أي قيمة غير موثّقة.</p>
      </article>
    </div>
  </section>
  `;
}
