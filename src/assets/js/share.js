/**
 * @fileoverview مشاركة الصفحة عبر Web Share API أو نسخ الرابط، وزر الطباعة النظيفة.
 */

export function initShareAndPrint() {
  const shareBtn = document.querySelector('[data-share-btn]');
  const printBtn = document.querySelector('[data-print-btn]');
  const statusEl = document.querySelector('[data-action-status]');

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: document.title,
        url: window.location.href
      };

      try {
        if (typeof navigator.share === 'function') {
          await navigator.share(shareData);
          if (statusEl) statusEl.textContent = 'تمت مشاركة الرابط.';
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(window.location.href);
          if (statusEl) statusEl.textContent = 'تم نسخ رابط الصفحة إلى الحافظة.';
        }
      } catch {
        // المستخدم ألغى المشاركة أو المتصفح منع النسخ
      }
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

initShareAndPrint();
