/* =====================================================
   Posts loader — читает posts/index.json и файлы месяцев
   Экспортирует: window.AlphaPosts
   ===================================================== */
(function () {
  'use strict';

  const INDEX_URL = 'posts/index.json';
  let cache = null;        // массив всех постов
  let cachePromise = null; // чтобы не грузить дважды

  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
      return r.json();
    });
  }

  /**
   * Загружает все посты из всех файлов, указанных в index.json.
   * @returns {Promise<Array>} массив постов (отсортирован по date desc)
   */
  function loadPosts() {
    if (cache) return Promise.resolve(cache);
    if (cachePromise) return cachePromise;

    cachePromise = fetchJson(INDEX_URL)
      .then(function (index) {
        const files = (index && index.files) || [];
        return Promise.all(files.map(fetchJson));
      })
      .then(function (months) {
        const all = [];
        months.forEach(function (m) {
          (m.posts || []).forEach(function (p) { all.push(p); });
        });
        all.sort(function (a, b) {
          return new Date(b.date) - new Date(a.date);
        });
        cache = all;
        cachePromise = null;
        return all;
      })
      .catch(function (err) {
        cachePromise = null;
        console.error('[AlphaPosts] loadPosts failed:', err);
        throw err;
      });

    return cachePromise;
  }

  /** Последние N постов (для главной) */
  function getLatest(count) {
    return loadPosts().then(function (all) {
      return all.slice(0, count || 4);
    });
  }

  /** Один пост по slug */
  function getBySlug(slug) {
    return loadPosts().then(function (all) {
      return all.find(function (p) { return p.slug === slug; }) || null;
    });
  }

  /** Все уникальные теги (нижний регистр) */
  function getAllTags() {
    return loadPosts().then(function (all) {
      const set = new Set();
      all.forEach(function (p) {
        (p.tags || []).forEach(function (t) { set.add(t); });
      });
      return Array.from(set).sort();
    });
  }

  /** Загрузка тела поста (.md) */
  function loadContent(post) {
    if (!post || !post.contentUrl) return Promise.resolve('');
    return fetch(post.contentUrl, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + post.contentUrl);
      return r.text();
    });
  }

  /** Форматирование даты: "27 May, 2026" */
  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ', ' + d.getUTCFullYear();
  }

  /** Экранирование HTML (для вставки текста в шаблоны) */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  window.AlphaPosts = {
    loadPosts: loadPosts,
    getLatest: getLatest,
    getBySlug: getBySlug,
    getAllTags: getAllTags,
    loadContent: loadContent,
    formatDate: formatDate,
    escapeHtml: escapeHtml
  };
})();