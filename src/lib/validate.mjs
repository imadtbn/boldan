/**
 * @fileoverview التحقق الصارم من بيانات كل دولة مقابل قواعد data/schema.json.
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9-]+$/;

/**
 * التحقق من كائن القيمة الموثّقة.
 * @param {any} obj
 * @param {string} path
 * @param {string[]} errors
 * @param {string[]} warnings
 */
function checkVerified(obj, path, errors, warnings) {
  if (!obj || typeof obj !== 'object') {
    errors.push(`${path}: يجب أن يكون كائناً موثقاً.`);
    return;
  }
  if (obj.value === null && obj.needs_review !== true) {
    errors.push(`${path}: عند كون القيمة null يجب ضبط needs_review: true.`);
  }
  if (obj.needs_review === true) {
    warnings.push(`${path}: موسوم بـ needs_review: true ويحتاج مراجعة.`);
  }
  if (!obj.source || typeof obj.source !== 'string') {
    errors.push(`${path}.source: حقل المصدر مطلوب.`);
  }
  if (!obj.sourceUrl || !/^https?:\/\//.test(obj.sourceUrl)) {
    errors.push(`${path}.sourceUrl: رابط مصدر صالح مطلوب.`);
  }
  if (!obj.lastVerified || !ISO_DATE_RE.test(obj.lastVerified)) {
    errors.push(`${path}.lastVerified: تاريخ تحقق بصيغة YYYY-MM-DD مطلوب.`);
  }
}

/**
 * التحقق من صحة سجل دولة كامل.
 * @param {any} country
 * @param {string} filename
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validateCountry(country, filename) {
  const errors = [];
  const warnings = [];
  const prefix = `[${filename}]`;

  const requiredTop = [
    'identity', 'geography', 'demographics', 'politics',
    'symbols', 'economy', 'timeAndContact', 'content', 'sources', 'updatedAt'
  ];
  for (const key of requiredTop) {
    if (!(key in country)) errors.push(`${prefix} القسم المطلوب مفقود: ${key}`);
  }

  if (country.identity) {
    if (!SLUG_RE.test(country.identity.slug || '')) {
      errors.push(`${prefix} identity.slug غير صالح.`);
    }
    if (!/^[A-Z]{2}$/.test(country.identity.iso2 || '')) {
      errors.push(`${prefix} identity.iso2 يجب أن يكون حرفين لاتينيين كبيرين.`);
    }
    if (!country.identity.commonNameAr || !country.identity.officialNameAr) {
      errors.push(`${prefix} الاسم الشائع والرسمي بالعربية مطلوبان.`);
    }
  }

  if (country.geography) {
    checkVerified(country.geography.areaKm2, `${prefix} geography.areaKm2`, errors, warnings);
  }
  if (country.demographics) {
    checkVerified(country.demographics.population, `${prefix} demographics.population`, errors, warnings);
    checkVerified(country.demographics.densityPerKm2, `${prefix} demographics.densityPerKm2`, errors, warnings);
    checkVerified(country.demographics.religions?.breakdown, `${prefix} demographics.religions.breakdown`, errors, warnings);
  }
  if (country.politics) {
    checkVerified(country.politics.headOfState, `${prefix} politics.headOfState`, errors, warnings);
    checkVerified(country.politics.headOfGovernment, `${prefix} politics.headOfGovernment`, errors, warnings);
  }
  if (country.economy) {
    checkVerified(country.economy.gdpNominalUsd, `${prefix} economy.gdpNominalUsd`, errors, warnings);
    checkVerified(country.economy.gdpPerCapitaUsd, `${prefix} economy.gdpPerCapitaUsd`, errors, warnings);
    checkVerified(country.economy.hdi, `${prefix} economy.hdi`, errors, warnings);
  }

  if (country.content) {
    if (!country.content.seo?.title || country.content.seo.title.length > 70) {
      errors.push(`${prefix} content.seo.title مفقود أو يتجاوز 70 حرفاً.`);
    }
    if (!country.content.seo?.description || country.content.seo.description.length < 110 || country.content.seo.description.length > 165) {
      errors.push(`${prefix} content.seo.description يجب أن يكون بين 110 و165 حرفاً.`);
    }
    if (!Array.isArray(country.content.faq) || country.content.faq.length < 5) {
      errors.push(`${prefix} يجب توفير 5 أسئلة شائعة على الأقل.`);
    }
  }

  if (!Array.isArray(country.sources) || country.sources.length === 0) {
    errors.push(`${prefix} يجب إدراج مصدر واحد على الأقل.`);
  }
  if (!ISO_DATE_RE.test(country.updatedAt || '')) {
    errors.push(`${prefix} updatedAt يجب أن يكون بصيغة YYYY-MM-DD.`);
  }

  return { errors, warnings };
}
