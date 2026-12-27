/* =====================================================
   Рендер галереи: #aboutSlider (главная) и #aboutGallery (about.html)
   ===================================================== */
(function () {
  'use strict';

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'dataset') Object.assign(node.dataset, attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  /* ---------- слайдер (главная) ---------- */
  function renderSlider(photos) {
    const box = document.getElementById('aboutSlider');
    if (!box) return;
    box.innerHTML = '';
    photos.forEach(function (p) {
      box.appendChild(el('figure', { class: 'about-slider__item' }, [
        el('img', {
          src: p.src,
          alt: p.alt || '',
          loading: 'lazy',
          width: p.width || undefined,
          height: p.height || undefined
        }),
        p.caption
          ? el('figcaption', { class: 'about-slider__caption' }, [
              el('p', { text: p.caption })
            ])
          : null
      ]));
    });
  }

  /* ---------- галерея (about.html) ---------- */
  function renderGallery(photos) {
    const box = document.getElementById('aboutGallery');
    if (!box) return;
    box.innerHTML = '';
    photos.forEach(function (p) {
      box.appendChild(el('figure', { class: 'gallery__image' }, [
        el('img', {
          src: p.src,
          alt: p.alt || '',
          loading: 'lazy',
          width: p.width || undefined,
          height: p.height || undefined
        }),
        p.caption
          ? el('figcaption', { class: 'gallery__image__caption', text: p.caption })
          : null
      ]));
    });
  }

  /* ---------- init слайдера ---------- */
  function initSlider() {
    if (typeof tns !== 'function') return;
    const container = document.querySelector('#aboutSlider');
    if (!container) return;
    // Уже инициализирован?
    if (container.classList.contains('tns-slider')) return;
    try {
      tns({
        container: '#aboutSlider',
        items: 1,
        gutter: 0,
        nav: true,
        controls: false,
        autoplay: true,
        speed: 800,
        autoplayTimeout: 5000,
        autoplayButtonOutput: false,
        responsive: false
      });
    } catch (e) {
      console.warn('[gallery-render] tns init failed:', e);
    }
  }

  function init() {
    if (!window.AlphaGallery) return;

    window.AlphaGallery.loadPhotos().then(function (photos) {
      renderSlider(photos);
      renderGallery(photos);
      initSlider();

      if (window.AlphaZoom && typeof window.AlphaZoom.bind === 'function') {
        window.AlphaZoom.bind();
      }
    }).catch(function (err) {
      console.error('[gallery-render]', err);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();