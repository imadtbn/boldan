/**
 * @fileoverview تحميل كسول لخريطة Leaflet + OpenStreetMap عند ضغط المستخدم فقط، مع التحقق بـ SRI.
 */

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_CSS_SRI = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const LEAFLET_JS_SRI = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';

/**
 * تحميل مورد Leaflet عند الطلب فقط.
 * @returns {Promise<void>}
 */
function loadLeafletAssets() {
  return new Promise((resolve, reject) => {
    if (window.L) {
      resolve();
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = LEAFLET_CSS;
    link.integrity = LEAFLET_CSS_SRI;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.integrity = LEAFLET_JS_SRI;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('تعذّر تحميل مكتبة الخريطة التفاعلية.'));
    document.head.appendChild(script);
  });
}

export function initInteractiveMap() {
  const trigger = document.querySelector('[data-load-map]');
  const container = document.querySelector('[data-map-canvas]');
  if (!trigger || !container) return;

  trigger.addEventListener('click', async () => {
    const lat = Number(trigger.getAttribute('data-lat'));
    const lng = Number(trigger.getAttribute('data-lng'));
    const label = trigger.getAttribute('data-label') || '';

    trigger.disabled = true;
    trigger.textContent = 'جارٍ تحميل الخريطة...';

    try {
      await loadLeafletAssets();
      container.textContent = '';
      container.style.blockSize = '22rem';

      const map = window.L.map(container).setView([lat, lng], 5);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap</a>'
      }).addTo(map);

      window.L.marker([lat, lng]).addTo(map).bindPopup(label).openPopup();
      trigger.textContent = 'الخريطة التفاعلية مفعّلة';
    } catch {
      trigger.disabled = false;
      trigger.textContent = 'تعذّر التحميل — حاول مجدداً';
    }
  });
}

initInteractiveMap();
