/**
 * @fileoverview قالب صفحة الدولة الكامل وفق ترتيب الأقسام المعتمد (البند 7).
 */
import { escapeHtml, formatNumberHtml, formatUsdBillionsHtml } from '../src/lib/format.js';

/**
 * توليد سطر مصدر مصغّر داخل بطاقة حقيقة.
 * @param {{ year?: number | null, source: string, sourceUrl: string, lastVerified: string }} meta
 * @returns {string}
 */
function renderSourceCaption(meta) {
  const yr = meta.year ? ` (${meta.year})` : '';
  return `<span class="fact-box__source">المصدر: <a href="${escapeHtml(meta.sourceUrl)}" rel="noopener noreferrer" target="_blank">${escapeHtml(meta.source)}</a>${escapeHtml(yr)} • تحقق: <bdi>${escapeHtml(meta.lastVerified)}</bdi></span>`;
}

/**
 * توليد محتوى صفحة الدولة الكاملة.
 * @param {{ country: any, availableSlugs: Set<string>, basePath: string }} ctx
 * @returns {string}
 */
export function renderCountryPage({ country, availableSlugs, basePath }) {
  const { identity, geography, demographics, politics, symbols, economy, timeAndContact, content, sources, updatedAt } = country;
  const name = identity.commonNameAr;

  const neighborsHtml = geography.neighbors
    .map((n) => {
      if (availableSlugs.has(n.slug)) {
        return `<li><a class="tag" href="${escapeHtml(basePath)}countries/${escapeHtml(n.slug)}/">${escapeHtml(n.nameAr)}</a></li>`;
      }
      return `<li><span class="tag">${escapeHtml(n.nameAr)}</span></li>`;
    })
    .join('\n');

  const historyErasHtml = (content.historyEras || [])
    .map((era) => `
      <div class="stack-sm">
        <h3>${escapeHtml(era.titleAr)} <span class="text-sm text-muted">(<bdi>${escapeHtml(era.periodAr)}</bdi>)</span></h3>
        <p>${escapeHtml(era.bodyAr)}</p>
      </div>`)
    .join('\n');

  const timelineHtml = content.timeline
    .map((item) => `
      <li class="timeline__item">
        <span class="timeline__year"><bdi>${escapeHtml(item.yearAr)}</bdi></span>
        <span>${escapeHtml(item.eventAr)}</span>
      </li>`)
    .join('\n');

  const timezonesHtml = timeAndContact.timezones
    .map((tz) => `
      <div class="clock-card" data-clock-iana="${escapeHtml(tz.iana)}">
        <div class="stack-sm">
          <strong>${escapeHtml(tz.labelAr)}</strong>
          <span class="text-sm text-muted"><bdi>${escapeHtml(tz.iana)}</bdi> • <bdi>${escapeHtml(tz.utcOffset)}</bdi> • ${escapeHtml(tz.dstAr)}</span>
        </div>
        <div style="text-align:end;">
          <div class="clock-card__time" data-clock-time><bdi>${escapeHtml(tz.utcOffset)}</bdi></div>
          <div class="text-sm text-muted" data-clock-date>يُحدَّث تلقائياً عند تفعيل JavaScript</div>
        </div>
      </div>`)
    .join('\n');

  const faqHtml = content.faq
    .map((item, idx) => `
      <details class="faq-item"${idx === 0 ? ' open' : ''}>
        <summary class="faq-item__q">${escapeHtml(item.q)}</summary>
        <div class="faq-item__a"><p>${escapeHtml(item.a)}</p></div>
      </details>`)
    .join('\n');

  const sourcesHtml = sources
    .map((s) => `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer" target="_blank">${escapeHtml(s.name)}</a> <span class="text-sm text-muted">(الترخيص: <bdi>${escapeHtml(s.license)}</bdi>)</span></li>`)
    .join('\n');

  return `
  <div class="container">
    <!-- 1) Breadcrumbs ثم H1 ثم العلم ثم الملخص -->
    <nav class="breadcrumbs" aria-label="مسار التنقل">
      <ol class="breadcrumbs__list">
        <li class="breadcrumbs__item"><a href="${escapeHtml(basePath)}">الرئيسية</a></li>
        <li class="breadcrumbs__item"><a href="${escapeHtml(basePath)}#continents">${escapeHtml(geography.continentAr)}</a></li>
        <li class="breadcrumbs__item" aria-current="page">${escapeHtml(name)}</li>
      </ol>
    </nav>

    <header class="country-hero">
      <div class="country-hero__header">
        <img class="country-hero__flag" src="${escapeHtml(basePath + symbols.flagPath)}" alt="${escapeHtml(symbols.flagAltAr)}" width="88" height="59" fetchpriority="high" decoding="async">
        <div>
          <h1>${escapeHtml(name)}</h1>
          <p class="country-hero__official">${escapeHtml(identity.officialNameAr)} • <bdi lang="en">${escapeHtml(identity.englishName)}</bdi> (<bdi>${escapeHtml(identity.iso2)}</bdi> / <bdi>${escapeHtml(identity.iso3)}</bdi>)</p>
        </div>
      </div>

      <p class="country-hero__summary">${escapeHtml(content.summaryAr)}</p>

      <div class="country-hero__actions" data-no-print>
        <button type="button" class="btn" data-share-btn>مشاركة الصفحة</button>
        <button type="button" class="btn" data-print-btn>طباعة الدليل</button>
        <button type="button" class="btn" data-numeral-toggle aria-pressed="false">أرقام مشرقية (٠-٩)</button>
        <span class="text-sm text-muted" data-action-status role="status" aria-live="polite" style="align-self:center;"></span>
      </div>
    </header>

    <div class="country-layout">
      <!-- 2 و 3) الشريط الجانبي: بطاقة الدولة Infobox + فهرس المحتويات TOC -->
      <aside class="country-sidebar" aria-label="بطاقة الحقائق وفهرس المحتويات">
        <details class="panel" open>
          <summary class="panel__summary">بطاقة ${escapeHtml(name)} السريعة</summary>
          <div class="panel__body">
            <dl class="infobox-list">
              <div class="infobox-row"><dt>العاصمة</dt><dd>${escapeHtml(geography.capitalAr)}</dd></div>
              <div class="infobox-row"><dt>القارة</dt><dd>${escapeHtml(geography.continentAr)}</dd></div>
              <div class="infobox-row"><dt>عدد السكان (${escapeHtml(demographics.population.year)})</dt><dd>${formatNumberHtml(demographics.population.value)} نسمة</dd></div>
              <div class="infobox-row"><dt>المساحة</dt><dd>${formatNumberHtml(geography.areaKm2.value)} كم²</dd></div>
              <div class="infobox-row"><dt>العملة</dt><dd>${escapeHtml(economy.currency.nameAr)} (<bdi>${escapeHtml(economy.currency.code)}</bdi>)</dd></div>
              <div class="infobox-row"><dt>اللغات الرسمية</dt><dd>${escapeHtml(demographics.languages.official.join('، '))}</dd></div>
              <div class="infobox-row"><dt>نظام الحكم</dt><dd>${escapeHtml(politics.governmentTypeAr)}</dd></div>
              <div class="infobox-row"><dt>رئيس الدولة</dt><dd>${escapeHtml(politics.headOfState.value)}</dd></div>
              <div class="infobox-row"><dt>رئيس الحكومة</dt><dd>${escapeHtml(politics.headOfGovernment.value)}</dd></div>
              <div class="infobox-row"><dt>رمز الاتصال</dt><dd><bdi>${escapeHtml(timeAndContact.callingCode)}</bdi></dd></div>
              <div class="infobox-row"><dt>النطاق العلوي</dt><dd><bdi>${escapeHtml(timeAndContact.tld)}</bdi></dd></div>
              <div class="infobox-row"><dt>المنطقة الزمنية</dt><dd><bdi>${escapeHtml(timeAndContact.timezones[0].utcOffset)}</bdi></dd></div>
            </dl>
          </div>
        </details>

        <details class="panel" open data-no-print>
          <summary class="panel__summary">فهرس المحتويات</summary>
          <nav class="panel__body" aria-label="أقسام صفحة ${escapeHtml(name)}">
            <ul class="toc-list">
              <li><a href="#location-map">الموقع والخريطة</a></li>
              <li><a href="#geography">الجغرافيا والمناخ</a></li>
              <li><a href="#history">التاريخ والخط الزمني</a></li>
              <li><a href="#politics">نظام الحكم والسياسة</a></li>
              <li><a href="#demographics">السكان واللغات والديانات</a></li>
              <li><a href="#economy">الاقتصاد والعملة</a></li>
              <li><a href="#culture">الثقافة والمطبخ</a></li>
              <li><a href="#tourism">السياحة وأبرز المعالم</a></li>
              <li><a href="#local-time">الوقت المحلي الحي والاتصال</a></li>
              <li><a href="#symbols">العلم والعيد الوطني والنشيد</a></li>
              <li><a href="#faq">أسئلة شائعة عن ${escapeHtml(name)}</a></li>
              <li><a href="#sources">المصادر وتاريخ التحديث</a></li>
            </ul>
          </nav>
        </details>
      </aside>

      <!-- 4 و 5 و 6) المقال الموسوعي الرئيسي -->
      <article class="country-article">
        <section class="content-section" id="location-map" aria-labelledby="h-map">
          <h2 class="content-section__title" id="h-map">الموقع الجغرافي وخريطة ${escapeHtml(name)}</h2>
          <p>تقع ${escapeHtml(name)} في ${escapeHtml(geography.subregionAr)} ضمن قارة ${escapeHtml(geography.continentAr)} عند الإحداثيات التقريبية <bdi>${geography.coordinates.lat}°N, ${geography.coordinates.lng}°E</bdi>، وتُعد دولة ${geography.isLandlocked ? 'غير ساحلية' : 'ساحلية'}.</p>

          <div class="map-box">
            <div class="map-box__canvas" data-map-canvas>
              <img src="${escapeHtml(basePath)}assets/maps/${escapeHtml(identity.slug)}.svg" alt="خريطة موقع ${escapeHtml(name)}" width="800" height="440" loading="lazy" decoding="async">
            </div>
            <div class="map-box__footer" data-no-print>
              <span>خريطة SVG ثابتة (Natural Earth) — لا تستهلك بيانات إضافية.</span>
              <button type="button" class="btn btn--primary" data-load-map data-lat="${geography.coordinates.lat}" data-lng="${geography.coordinates.lng}" data-label="${escapeHtml(name)} — ${escapeHtml(geography.capitalAr)}">تفاعل مع الخريطة</button>
            </div>
          </div>
        </section>

        <section class="content-section" id="geography" aria-labelledby="h-geo">
          <h2 class="content-section__title" id="h-geo">الجغرافيا والمناخ في ${escapeHtml(name)}</h2>
          <div class="facts-grid">
            <div class="fact-box">
              <span class="fact-box__label">المساحة الإجمالية</span>
              <span class="fact-box__value">${formatNumberHtml(geography.areaKm2.value)} ${escapeHtml(geography.areaKm2.unit)}</span>
              ${renderSourceCaption(geography.areaKm2)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">أعلى نقطة</span>
              <span class="fact-box__value">${escapeHtml(geography.highestPoint)}</span>
            </div>
            <div class="fact-box">
              <span class="fact-box__label">أدنى نقطة</span>
              <span class="fact-box__value">${escapeHtml(geography.lowestPoint)}</span>
            </div>
            <div class="fact-box">
              <span class="fact-box__label">أكبر مدينة</span>
              <span class="fact-box__value">${escapeHtml(geography.largestCityAr)}</span>
            </div>
          </div>
          <p><strong>المناخ:</strong> ${escapeHtml(geography.climateAr)}</p>
          <p><strong>أبرز السلاسل الجبلية:</strong> ${escapeHtml(geography.mountains.join('، '))}.</p>
          <p><strong>أبرز الأنهار والأودية:</strong> ${escapeHtml(geography.rivers.join('، '))}.</p>
        </section>

        <section class="content-section" id="history" aria-labelledby="h-history">
          <h2 class="content-section__title" id="h-history">تاريخ ${escapeHtml(name)}</h2>
          <p>${escapeHtml(content.historyIntroAr)}</p>
          ${historyErasHtml}
          <h3>أبرز المحطات في الخط الزمني</h3>
          <ol class="timeline">
            ${timelineHtml}
          </ol>
        </section>

        <section class="content-section" id="politics" aria-labelledby="h-politics">
          <h2 class="content-section__title" id="h-politics">نظام الحكم في ${escapeHtml(name)}</h2>
          <div class="facts-grid">
            <div class="fact-box">
              <span class="fact-box__label">نظام الحكم</span>
              <span class="fact-box__value">${escapeHtml(politics.governmentTypeAr)}</span>
            </div>
            <div class="fact-box">
              <span class="fact-box__label">رئيس الدولة</span>
              <span class="fact-box__value">${escapeHtml(politics.headOfState.value)}</span>
              ${renderSourceCaption(politics.headOfState)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">رئيس الحكومة</span>
              <span class="fact-box__value">${escapeHtml(politics.headOfGovernment.value)}</span>
              ${renderSourceCaption(politics.headOfGovernment)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">تاريخ الاستقلال</span>
              <span class="fact-box__value">${escapeHtml(politics.independenceOrFoundation)}</span>
            </div>
          </div>
          <p><strong>الدستور:</strong> ${escapeHtml(politics.constitution)}</p>
          <div>
            <strong>أبرز العضويات الدولية والإقليمية:</strong>
            <ul class="tag-list mt-4">
              ${politics.memberships.map((m) => `<li class="tag">${escapeHtml(m)}</li>`).join('\n')}
            </ul>
          </div>
        </section>

        <section class="content-section" id="demographics" aria-labelledby="h-demo">
          <h2 class="content-section__title" id="h-demo">السكان واللغات والديانات في ${escapeHtml(name)}</h2>
          <div class="facts-grid">
            <div class="fact-box">
              <span class="fact-box__label">عدد السكان</span>
              <span class="fact-box__value">${formatNumberHtml(demographics.population.value)} ${escapeHtml(demographics.population.unit)}</span>
              ${renderSourceCaption(demographics.population)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">الكثافة السكانية</span>
              <span class="fact-box__value">${formatNumberHtml(demographics.densityPerKm2.value)} ${escapeHtml(demographics.densityPerKm2.unit)}</span>
              ${renderSourceCaption(demographics.densityPerKm2)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">الدين الرسمي</span>
              <span class="fact-box__value">${escapeHtml(demographics.religions.official || 'لا يوجد دين رسمي')}</span>
            </div>
          </div>
          <p><strong>اللغات الرسمية:</strong> ${escapeHtml(demographics.languages.official.join('، '))}. <strong>لغات أخرى مستخدمة:</strong> ${escapeHtml(demographics.languages.other.join('، '))}.</p>
          <p><strong>التوزيع الديني:</strong> ${escapeHtml(demographics.religions.breakdown.value)} ${renderSourceCaption(demographics.religions.breakdown)}</p>
          <p><strong>النسيج السكاني:</strong> ${escapeHtml(demographics.ethnicGroups)}</p>
        </section>

        <section class="content-section" id="economy" aria-labelledby="h-economy">
          <h2 class="content-section__title" id="h-economy">ما عملة ${escapeHtml(name)}؟ الاقتصاد والمؤشرات</h2>
          <div class="facts-grid">
            <div class="fact-box">
              <span class="fact-box__label">العملة الرسمية</span>
              <span class="fact-box__value">${escapeHtml(economy.currency.nameAr)} (<bdi>${escapeHtml(economy.currency.code)}</bdi> / ${escapeHtml(economy.currency.symbol)})</span>
              <span class="fact-box__source">الجزء: ${escapeHtml(economy.currency.subunitAr)}</span>
            </div>
            <div class="fact-box">
              <span class="fact-box__label">الناتج المحلي الإجمالي (الاسمي)</span>
              <span class="fact-box__value">${formatUsdBillionsHtml(economy.gdpNominalUsd.value)}</span>
              ${renderSourceCaption(economy.gdpNominalUsd)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">نصيب الفرد من الناتج المحلي</span>
              <span class="fact-box__value">${formatNumberHtml(economy.gdpPerCapitaUsd.value)} دولار</span>
              ${renderSourceCaption(economy.gdpPerCapitaUsd)}
            </div>
            <div class="fact-box">
              <span class="fact-box__label">مؤشر التنمية البشرية (HDI)</span>
              <span class="fact-box__value">${formatNumberHtml(economy.hdi.value)} — ${escapeHtml(economy.hdi.unit)}</span>
              ${renderSourceCaption(economy.hdi)}
            </div>
          </div>
          <p><strong>أهم الصناعات:</strong> ${escapeHtml(economy.mainIndustries.join('، '))}.</p>
          <p><strong>أبرز الصادرات:</strong> ${escapeHtml(economy.mainExports.join('، '))}.</p>
        </section>

        <section class="content-section" id="culture" aria-labelledby="h-culture">
          <h2 class="content-section__title" id="h-culture">الثقافة والمطبخ في ${escapeHtml(name)}</h2>
          <p>${escapeHtml(content.cultureAr)}</p>
          <p><strong>المطبخ التقليدي:</strong> ${escapeHtml(content.cuisineAr)}</p>
        </section>

        <section class="content-section" id="tourism" aria-labelledby="h-tourism">
          <h2 class="content-section__title" id="h-tourism">السياحة وأبرز المعالم</h2>
          <p>${escapeHtml(content.tourismAr)}</p>
          <ul style="padding-inline-start: var(--space-5);" class="stack-sm">
            ${(content.landmarks || []).map((l) => `<li>${escapeHtml(l)}</li>`).join('\n')}
          </ul>
        </section>

        <section class="content-section" id="local-time" aria-labelledby="h-time">
          <h2 class="content-section__title" id="h-time">الوقت المحلي الحي ومعلومات الاتصال</h2>
          ${timezonesHtml}
          <div class="facts-grid">
            <div class="fact-box"><span class="fact-box__label">رمز الاتصال الدولي</span><span class="fact-box__value"><bdi>${escapeHtml(timeAndContact.callingCode)}</bdi></span></div>
            <div class="fact-box"><span class="fact-box__label">النطاق العلوي</span><span class="fact-box__value"><bdi>${escapeHtml(timeAndContact.tld)}</bdi></span></div>
            <div class="fact-box"><span class="fact-box__label">جهة القيادة</span><span class="fact-box__value">${escapeHtml(timeAndContact.drivingSideAr)}</span></div>
            <div class="fact-box"><span class="fact-box__label">الكهرباء والمقابس</span><span class="fact-box__value">${escapeHtml(timeAndContact.electricity)}</span></div>
          </div>
        </section>

        <section class="content-section" id="symbols" aria-labelledby="h-symbols">
          <h2 class="content-section__title" id="h-symbols">العلم والعيد الوطني والنشيد</h2>
          <div style="display:flex; flex-wrap:wrap; gap:var(--space-4); align-items:flex-start;">
            <img src="${escapeHtml(basePath + symbols.flagPath)}" alt="${escapeHtml(symbols.flagAltAr)}" width="160" height="107" style="border:1px solid var(--color-border); border-radius:var(--radius-sm);" loading="lazy" decoding="async">
            <div style="flex:1 1 18rem;" class="stack-sm">
              <h3>دلالة علم ${escapeHtml(name)}</h3>
              <p>${escapeHtml(symbols.flagDescriptionAr)}</p>
            </div>
          </div>
          <p><strong>شعار النبالة:</strong> ${escapeHtml(symbols.coatOfArmsAr)}</p>
          <p><strong>العيد الوطني:</strong> ${escapeHtml(politics.nationalDay.nameAr)} (<bdi>${escapeHtml(politics.nationalDay.dateAr)}</bdi>).</p>
          <p><strong>النشيد الوطني («${escapeHtml(symbols.anthemNameAr)}»):</strong> ${escapeHtml(symbols.anthemDetailsAr)}</p>
        </section>

        <section class="content-section" id="faq" aria-labelledby="h-faq">
          <h2 class="content-section__title" id="h-faq">أسئلة شائعة عن ${escapeHtml(name)}</h2>
          <div class="faq-list">
            ${faqHtml}
          </div>
        </section>

        <section class="content-section" id="neighbors" aria-labelledby="h-neighbors">
          <h2 class="content-section__title" id="h-neighbors">الدول المجاورة وحقائق سريعة</h2>
          <div>
            <strong>الحدود البرية لـ${escapeHtml(name)}:</strong>
            <ul class="tag-list mt-4">
              ${neighborsHtml}
            </ul>
          </div>
          <div>
            <strong>حقائق سريعة:</strong>
            <ul class="stack-sm mt-4" style="padding-inline-start: var(--space-5);">
              ${content.quickFacts.map((f) => `<li>${escapeHtml(f)}</li>`).join('\n')}
            </ul>
          </div>
        </section>

        <section class="content-section" id="sources" aria-labelledby="h-sources">
          <h2 class="content-section__title" id="h-sources">المصادر وتاريخ آخر تحديث</h2>
          <ul class="stack-sm" style="padding-inline-start: var(--space-5);">
            ${sourcesHtml}
          </ul>
          <p class="text-sm text-muted">تاريخ آخر تحديث ومراجعة تحريرية لهذه الصفحة: <time datetime="${escapeHtml(updatedAt)}"><bdi>${escapeHtml(updatedAt)}</bdi></time>.</p>
        </section>
      </article>
    </div>
  </div>
  `;
}
