/**
 * @fileoverview تبديل الوضع الفاتح والداكن مع حفظ التفضيل بأمان في localStorage.
 */

const STORAGE_KEY = 'boldan-theme';

/**
 * قراءة التفضيل المخزّن بأمان.
 * @returns {'light' | 'dark' | null}
 */
function readSavedTheme() {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

/**
 * حفظ التفضيل بأمان.
 * @param {'light' | 'dark'} theme
 */
function saveTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // تجاهل أخطاء وضع التصفح الخاص أو تعطيل التخزين
  }
}

/**
 * تطبيق الوضع وتحديث حالة الزر.
 * @param {'light' | 'dark'} theme
 * @param {HTMLButtonElement | null} toggleBtn
 */
function applyTheme(theme, toggleBtn) {
  document.documentElement.setAttribute('data-theme', theme);
  if (toggleBtn) {
    const isDark = theme === 'dark';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.textContent = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
  }
}

/**
 * تهيئة وحدة تبديل المظهر.
 */
export function initTheme() {
  const toggleBtn = document.querySelector('[data-theme-toggle]');
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const initial = readSavedTheme() ?? (prefersDark ? 'dark' : 'light');

  applyTheme(initial, toggleBtn);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, toggleBtn);
    saveTheme(next);
  });
}

initTheme();
