/**
 * @fileoverview دوال تنسيق الأرقام وهروب النصوص والتطبيع العربي لسكربت البناء.
 */

const NUM_FMT = new Intl.NumberFormat('ar-u-nu-latn', { maximumFractionDigits: 2 });

/**
 * هروب آمن للنصوص داخل HTML.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * تنسيق رقم بأرقام غربية افتراضياً مع إمكانية التبديل لاحقاً عبر data-num.
 * @param {number | null | undefined} value
 * @returns {string}
 */
export function formatNumberHtml(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '<span class="text-muted">غير متوفر</span>';
  }
  return `<bdi data-num="${value}">${NUM_FMT.format(value)}</bdi>`;
}

/**
 * تنسيق قيمة مالية بالدولار بالمليار أو القيمة الكاملة.
 * @param {number | null | undefined} value
 * @returns {string}
 */
export function formatUsdBillionsHtml(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '<span class="text-muted">غير متوفر</span>';
  }
  if (value >= 1e9) {
    const billions = Number((value / 1e9).toFixed(2));
    return `<bdi data-num="${billions}">${NUM_FMT.format(billions)}</bdi> مليار دولار`;
  }
  return `<bdi data-num="${value}">${NUM_FMT.format(value)}</bdi> دولار`;
}

/**
 * تطبيع النص العربي لفهرس البحث (توحيد الهمزات والتاء المربوطة والياء وإزالة التشكيل).
 * @param {string} text
 * @returns {string}
 */
export function normalizeArabic(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}
