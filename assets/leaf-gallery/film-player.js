/* The Art of Change: real material artworks, no procedural shapes or synthetic effects. */
(() => {
  'use strict';
  const host = document.querySelector('[data-living-leaf]');
  if (!host || host.dataset.artChangeReady) return;
  host.dataset.artChangeReady = 'loading';
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [new Image(), new Image()];
  layers.forEach((image, i) => {
    image.className = 'cg-art-image';
    image.alt = '';
    image.decoding = 'async';
    image.dataset.artLayer = String(i);
    image.setAttribute('aria-hidden', 'true');
    host.appendChild(image);
  });
  // Original ChangeGrows/BuzziBee character artwork: an actual cartoon,
  // not an algorithmically drawn geometric substitute.
  const mascotLayer = document.createElement('div');
  mascotLayer.className = 'cg-art-mascot-layer';
  mascotLayer.setAttribute('aria-hidden', 'true');
  const curiousBee = new Image();
  curiousBee.className = 'cg-art-mascot cg-art-mascot--curious';
  curiousBee.src = '/assets/leaf-gallery/characters/buzzibee-curious.svg';
  curiousBee.alt = '';
  const pixelBee = new Image();
  pixelBee.className = 'cg-art-mascot cg-art-mascot--pixel';
  pixelBee.src = '/assets/leaf-gallery/characters/buzzibee-pixel.svg';
  pixelBee.alt = '';
  mascotLayer.append(curiousBee, pixelBee);
  host.appendChild(mascotLayer);
  function syncMascot(scene) {
    mascotLayer.classList.toggle('is-active', scene === 2 || scene === 8);
    curiousBee.hidden = scene !== 2;
    pixelBee.hidden = scene !== 8;
  }
  syncMascot(0);
  const controls = document.createElement('div');
  controls.className = 'cg-art-controls';
  const toggle = document.createElement('button');
  toggle.className = 'cg-art-pause';
  toggle.type = 'button';
  toggle.title = 'Pause or resume the leaf artwork';
  controls.appendChild(toggle);
  host.appendChild(controls);

  let films = [], active = 0, index = 0, timer = 0, visible = !document.hidden;
  let inView = true, paused = motionPreference.matches, transitioning = false, killed = false;
  const defaultSeconds = 2.5;
  const artworkUrl = (i) => '/assets/leaf-gallery/artworks/' + String(i + 1).padStart(2, '0') + '-' + films[i].id + '.webp?v=illustrated-v5';
  const playing = () => !paused && visible && inView && !killed;
  function clear() { clearTimeout(timer); timer = 0; }
  function updateButton() {
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Play The Art of Change' : 'Pause The Art of Change');
    toggle.setAttribute('aria-pressed', String(paused));
  }
  function loadedImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Art asset failed: ' + url));
      image.src = url;
      if (image.complete && image.naturalWidth) resolve(image);
    });
  }
  function prefetch(i) {
    if (!films.length) return;
    const next = new Image();
    next.src = artworkUrl(i % films.length);
  }
  function schedule() {
    clear();
    if (playing() && films.length && !transitioning) {
      timer = setTimeout(advance, Math.max(1500, (films[index].seconds || defaultSeconds) * 1000));
    }
  }
  async function advance() {
    clear();
    if (!playing() || transitioning || !films.length) return;
    transitioning = true;
    const nextIndex = (index + 1) % films.length;
    const nextLayer = 1 - active;
    try {
      const asset = await loadedImage(artworkUrl(nextIndex));
      if (killed || !visible || !inView || paused) return;
      const node = layers[nextLayer];
      node.src = asset.src;
      node.classList.add('is-active');
      layers[active].classList.remove('is-active');
      active = nextLayer;
      index = nextIndex;
      host.dataset.galleryScene = films[index].id;
      syncMascot(index);
      prefetch((index + 1) % films.length);
    } catch (error) {
      console.error('[The Art of Change] Gallery artwork missing:', error.message);
      host.dataset.artAssetError = films[nextIndex].id;
      // Keep the last verified artwork visible rather than show placeholders.
    } finally {
      transitioning = false;
      schedule();
    }
  }
  function pauseForVisibility() {
    visible = !document.hidden;
    if (!visible) clear();
    else schedule();
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateButton();
    if (paused) clear();
    else schedule();
  });
  document.addEventListener('visibilitychange', pauseForVisibility);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (!inView) clear();
      else schedule();
    }, { threshold: 0.08 }).observe(host);
  }
  motionPreference.addEventListener?.('change', (e) => {
    if (e.matches) {
      paused = true;
      updateButton();
      clear();
    }
  });
  fetch('/assets/leaf-gallery/manifest.json?v=art-of-change-illustrated-v5', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('Art manifest HTTP ' + response.status);
      return response.json();
    })
    .then(async (data) => {
      if (!Array.isArray(data.films) || data.films.length !== 18) {
        throw new Error('Expected eighteen individual artworks');
      }
      films = data.films;
      const first = await loadedImage(artworkUrl(0));
      layers[0].src = first.src;
      layers[0].classList.add('is-active', 'is-initial');
      setTimeout(() => layers[0].classList.remove('is-initial'), 170);
      host.classList.add('is-ready', 'cg-gallery-ready');
      host.dataset.leafGallery = 'art-of-change-illustrated-v5';
      host.dataset.artChangeReady = 'yes';
      host.dataset.galleryCount = String(films.length);
      host.dataset.galleryScene = films[0].id;
      syncMascot(0);
      updateButton();
      prefetch(1);
      schedule();
    })
    .catch((error) => {
      host.dataset.artChangeReady = 'asset-error';
      host.dataset.leafGallery = 'fallback';
      console.error('[The Art of Change]', error);
      controls.remove();
      layers.forEach((layer) => layer.remove());
      mascotLayer.remove();
    });
})();