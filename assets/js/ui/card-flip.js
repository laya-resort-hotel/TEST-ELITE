import { $$ } from '../core/dom.js?v=20260417flip3d1';

function setSide(card, side) {
  if (!card) return;
  const scene = card.querySelector('.elite-card-scene');
  const frontBtn = card.querySelector('[data-card-side="front"]');
  const backBtn = card.querySelector('[data-card-side="back"]');
  const label = card.querySelector('[data-card-label]');
  const downloadBtn = card.querySelector('[data-card-download]');
  const frontFace = card.querySelector('.elite-card-front');
  const backFace = card.querySelector('.elite-card-back');
  const isBack = side === 'back';

  scene?.classList.toggle('is-flipped', isBack);
  frontBtn?.classList.toggle('active', !isBack);
  backBtn?.classList.toggle('active', isBack);
  frontFace?.setAttribute('aria-hidden', isBack ? 'true' : 'false');
  backFace?.setAttribute('aria-hidden', isBack ? 'false' : 'true');
  scene?.setAttribute('aria-label', isBack ? 'Elite Black Card back preview' : 'Elite Black Card front preview');

  if (label) label.textContent = isBack ? 'Back view' : 'Front view';
  if (downloadBtn) downloadBtn.textContent = isBack ? 'Download back image' : 'Download front image';

  card.dataset.side = side;
}

function toggleSide(card) {
  setSide(card, card.dataset.side === 'back' ? 'front' : 'back');
}

function bindTilt(scene) {
  if (!scene) return;

  const coarse = () => window.matchMedia('(pointer: coarse)').matches;

  const resetTilt = () => {
    scene.style.setProperty('--tilt-x', '0deg');
    scene.style.setProperty('--tilt-y', '0deg');
    scene.style.setProperty('--shine-x', '50%');
    scene.style.setProperty('--shine-y', '20%');
  };

  const applyTilt = (clientX, clientY) => {
    const rect = scene.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const tiltY = (px - 0.5) * 18;
    const tiltX = (0.5 - py) * 14;
    scene.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
    scene.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
    scene.style.setProperty('--shine-x', `${(px * 100).toFixed(1)}%`);
    scene.style.setProperty('--shine-y', `${(py * 100).toFixed(1)}%`);
  };

  scene.addEventListener('mousemove', (event) => {
    if (coarse()) return;
    applyTilt(event.clientX, event.clientY);
  });

  scene.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'touch') return;
    applyTilt(event.clientX, event.clientY);
  });

  scene.addEventListener('mouseleave', resetTilt);
  scene.addEventListener('pointerleave', resetTilt);
  scene.addEventListener('blur', resetTilt);

  resetTilt();
}

function bindSwipe(scene, card) {
  if (!scene || !card) return;

  let startX = 0;
  let startY = 0;
  let dragging = false;
  let recentSwipeAt = 0;

  const swipeThreshold = 24;
  const verticalTolerance = 54;
  const clickSuppressMs = 420;

  const handleSwipeResult = (deltaX, deltaY) => {
    if (Math.abs(deltaX) < swipeThreshold) return false;
    if (Math.abs(deltaY) > verticalTolerance && Math.abs(deltaY) > Math.abs(deltaX)) return false;

    recentSwipeAt = Date.now();
    setSide(card, deltaX < 0 ? 'back' : 'front');
    return true;
  };

  scene.addEventListener('touchstart', (event) => {
    if (!event.touches || !event.touches.length) return;
    const touch = event.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    dragging = true;
  }, { passive: true });

  scene.addEventListener('touchend', (event) => {
    if (!dragging) return;
    const touch = event.changedTouches && event.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - startX;
    const deltaY = touch.clientY - startY;
    handleSwipeResult(deltaX, deltaY);
    dragging = false;
  }, { passive: true });

  scene.addEventListener('touchcancel', () => {
    dragging = false;
  }, { passive: true });

  scene.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    startX = event.clientX;
    startY = event.clientY;
    dragging = true;
  });

  scene.addEventListener('pointerup', (event) => {
    if (!dragging || event.pointerType !== 'touch') return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    handleSwipeResult(deltaX, deltaY);
    dragging = false;
  });

  const clickToggle = (event) => {
    if (Date.now() - recentSwipeAt < clickSuppressMs) return;
    event.preventDefault();
    toggleSide(card);
  };

  scene.addEventListener('click', clickToggle);
  card.addEventListener('click', (event) => {
    if (!event.target.closest('.elite-card-scene')) return;
    if (Date.now() - recentSwipeAt < clickSuppressMs) return;
  });
}

function downloadCurrentSide(card) {
  const side = card.dataset.side === 'back' ? 'back' : 'front';
  const img = card.querySelector(`.elite-card-${side} img`);
  const src = img?.getAttribute('src');
  if (!src) return;
  const link = document.createElement('a');
  link.href = src;
  link.download = `laya-elite-black-card-${side}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function bindFlipCards() {
  const cards = $$('[data-card-flip]');
  cards.forEach((card) => {
    if (card.dataset.flipBound === 'true') return;
    card.dataset.flipBound = 'true';

    const scene = card.querySelector('.elite-card-scene');
    const frontBtn = card.querySelector('[data-card-side="front"]');
    const backBtn = card.querySelector('[data-card-side="back"]');
    const toggleBtn = card.querySelector('[data-card-toggle]');
    const downloadBtn = card.querySelector('[data-card-download]');

    frontBtn?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setSide(card, 'front');
    });

    backBtn?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setSide(card, 'back');
    });

    toggleBtn?.addEventListener('click', (event) => {
      event.preventDefault();
      toggleSide(card);
    });

    downloadBtn?.addEventListener('click', (event) => {
      event.preventDefault();
      downloadCurrentSide(card);
    });

    scene?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleSide(card);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSide(card, 'front');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSide(card, 'back');
      }
    });

    // Tap anywhere inside the card visual area to flip.
    scene?.setAttribute('role', 'button');
    scene?.setAttribute('tabindex', '0');

    bindSwipe(scene, card);
    bindTilt(scene);
    setSide(card, card.dataset.defaultSide || 'front');
  });
}
