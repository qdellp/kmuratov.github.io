(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const image = document.getElementById('header-glass-map');
  if (!header || !image) return;
  // SVG refraction in backdrop-filter is drawn only by Chromium (Chrome, Edge,
  // Yandex, Opera). Elsewhere the header keeps the regular blur from shell.css.
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  // Phones skip it: re-filtering the backdrop under a fixed header on every scroll frame is too heavy for mobile GPUs.
  if (brands && brands.some(entry => /Chromium/i.test(entry.brand)) && matchMedia('(pointer: fine)').matches) document.documentElement.classList.add('glass-refraction');
  function attachLens(target, mapImage, lensDepth = 30) {
  let previousSize = '';
  function updateLens() {
    const width = Math.ceil(target.offsetWidth), height = Math.ceil(target.offsetHeight);
    if (!target.isConnected || width < 1 || height < 1) return;
    const key = `${width}:${height}`;
    if (key === previousSize) return;
    previousSize = key;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    const map = ctx.createImageData(width, height);
    const radius = Math.min(100, height / 2), depth = Math.min(lensDepth, height / 2);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const px = x + .5 - width / 2, py = y + .5 - height / 2;
      const qx = Math.abs(px) - (width / 2 - radius), qy = Math.abs(py) - (height / 2 - radius);
      const ax = Math.max(0, qx), ay = Math.max(0, qy), length = Math.hypot(ax, ay);
      const distance = radius - length - Math.min(Math.max(qx, qy), 0);
      let nx = 0, ny = 0;
      if (length) { nx = ax / length * Math.sign(px); ny = ay / length * Math.sign(py); }
      else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const edge = Math.max(0, Math.min(1, 1 - distance / depth));
      const strength = edge * edge * .63;
      const index = (y * width + x) * 4;
      map.data[index] = Math.round(128 + nx * strength * 127);
      map.data[index + 1] = Math.round(128 + ny * strength * 127);
      map.data[index + 2] = 128; map.data[index + 3] = 255;
    }
    ctx.putImageData(map, 0, 0);
    mapImage.setAttribute('href', canvas.toDataURL());
  }
  new ResizeObserver(updateLens).observe(target);
  updateLens();
  }
  attachLens(header, image);
  // Phones: content below the header is placed from its real bottom edge
  // (see --m-header-base in mobile-typography.css). offsetTop/offsetHeight
  // ignore the hide-on-scroll transform, so the layout never jumps.
  const phone = matchMedia('(max-width:800px)');
  const syncHeaderBottom = () => {
    if (phone.matches) document.documentElement.style.setProperty('--m-header-base', Math.ceil(header.offsetTop + header.offsetHeight) + 'px');
    else document.documentElement.style.removeProperty('--m-header-base');
  };
  new ResizeObserver(syncHeaderBottom).observe(header);
  phone.addEventListener('change', syncHeaderBottom);
  addEventListener('resize', syncHeaderBottom, { passive: true });
  addEventListener('load', syncHeaderBottom);
  addEventListener('orientationchange', syncHeaderBottom);
  syncHeaderBottom();
  document.querySelectorAll('.section-dots button').forEach(button => {
    const tooltip = document.createElement('small');
    tooltip.className = 'section-tooltip';
    tooltip.textContent = button.getAttribute('aria-label');
    tooltip.setAttribute('aria-hidden', 'true');
    button.append(tooltip);
  });
})();
