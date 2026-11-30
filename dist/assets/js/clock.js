/**
 * @fileoverview عرض الوقت المحلي الحي حسب معرّف IANA ودعم التبديل بين الأرقام الغربية والعربية المشرقية.
 */

const NUMERAL_KEY = 'boldan-numerals';

/**
 * @returns {'latn' | 'arab'}
 */
function getNumeralSystem() {
  try {
    return window.localStorage.getItem(NUMERAL_KEY) === 'arab' ? 'arab' : 'latn';
  } catch {
    return 'latn';
  }
}

/**
 * تحديث عناصر الساعة الحية في الصفحة.
 * @param {'latn' | 'arab'} numberingSystem
 */
function updateClocks(numberingSystem) {
  const nodes = document.querySelectorAll('[data-clock-iana]');
  if (!nodes.length) return;

  const now = new Date();
  const locale = `ar-u-nu-${numberingSystem}`;

  nodes.forEach((node) => {
    const iana = node.getAttribute('data-clock-iana');
    if (!iana) return;

    try {
      const timeFmt = new Intl.DateTimeFormat(locale, {
        timeZone: iana,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const dateFmt = new Intl.DateTimeFormat(locale, {
        timeZone: iana,
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const timeEl = node.querySelector('[data-clock-time]');
      const dateEl = node.querySelector('[data-clock-date]');
      if (timeEl) timeEl.textContent = timeFmt.format(now);
      if (dateEl) dateEl.textContent = dateFmt.format(now);
    } catch {
      // في حال عدم دعم المنطقة الزمنية يبقى النص الأولي من HTML كما هو
    }
  });
}

/**
 * تحديث الأرقام المعلّمة في الصفحة عند تبديل نظام الأرقام.
 * @param {'latn' | 'arab'} numberingSystem
 */
function updateNumbers(numberingSystem) {
  const locale = `ar-u-nu-${numberingSystem}`;
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });

  document.querySelectorAll('[data-num]').forEach((el) => {
    const raw = Number(el.getAttribute('data-num'));
    if (Number.isFinite(raw)) {
      el.textContent = fmt.format(raw);
    }
  });
}

/**
 * تهيئة الساعة وتبديل نظام الأرقام.
 */
export function initClockAndNumerals() {
  let currentSystem = getNumeralSystem();
  const numBtn = document.querySelector('[data-numeral-toggle]');

  const sync = () => {
    updateClocks(currentSystem);
    updateNumbers(currentSystem);
    if (numBtn) {
      numBtn.textContent = currentSystem === 'latn' ? 'أرقام مشرقية (٠-٩)' : 'أرقام غربية (0-9)';
      numBtn.setAttribute('aria-pressed', String(currentSystem === 'arab'));
    }
  };

  sync();

  if (document.querySelector('[data-clock-iana]')) {
    window.setInterval(() => updateClocks(currentSystem), 1000);
  }

  if (numBtn) {
    numBtn.addEventListener('click', () => {
      currentSystem = currentSystem === 'latn' ? 'arab' : 'latn';
      try {
        window.localStorage.setItem(NUMERAL_KEY, currentSystem);
      } catch {
        // تجاهل خطأ التخزين
      }
      sync();
    });
  }
}

initClockAndNumerals();
