/* =====================================================
   Gallery loader — читает img/gallery.json
   Экспортирует: window.AlphaGallery
   ===================================================== */
(function () {
  'use strict';

  const URL = 'img/gallery.json';
  let cache = null;

  function loadPhotos() {
    if (cache) return Promise.resolve(cache);
    return fetch(URL, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + URL);
        return r.json();
      })
      .then(function (data) {
        cache = data.photos || [];
        return cache;
      })
      .catch(function (err) {
        console.error('[AlphaGallery] loadPhotos failed:', err);
        throw err;
      });
  }

  window.AlphaGallery = { loadPhotos: loadPhotos };
})();