// Kaca "liquid glass" (liquid-glass-react, MIT, rdev) di setiap tombol.
// Tombol asli (link/handler) dipindah ke dalam kaca, jadi href dan event tetap jalan.
import { createElement as h, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import LiquidGlass from 'liquid-glass-react';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Slot({ el }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.appendChild(el); }, [el]);
  return h('span', { ref, style: { display: 'inline-flex' } });
}

function wrap(el) {
  const { width, height } = el.getBoundingClientRect();
  if (!width) return; // tersembunyi (mis. di HP), biarkan tombol biasa
  const radius = parseFloat(getComputedStyle(el).borderRadius) || 10;
  const host = document.createElement('span');
  host.className = 'glass-host';
  host.style.width = `${width}px`;
  host.style.height = `${height}px`;
  el.before(host);
  el.classList.add('in-glass');
  createRoot(host).render(
    h(LiquidGlass, {
      style: { position: 'absolute', top: '50%', left: '50%' },
      cornerRadius: radius,
      padding: '0',
      displacementScale: 48,
      blurAmount: 0.08,
      saturation: 140,
      aberrationIntensity: 1.5,
      elasticity: still ? 0 : 0.2,
    }, h(Slot, { el })),
  );
}

// tunggu font supaya ukuran tombol yang diukur sudah final
document.fonts.ready.then(() => {
  document.querySelectorAll('.btn').forEach(wrap); // navigasi tetap datar: kaca di tombol 36px bikin teks & isi tidak sejajar
});
