/* =====================================================
   Projects loader — читает projects/index.json и файлы
   Экспортирует: window.AlphaProjects
   ===================================================== */
(function () {
  'use strict';

  const INDEX_URL = 'projects/index.json';
  let cache = null;
  let cachePromise = null;

  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
      return r.json();
    });
  }

  /**
   * Загружает все проекты из всех файлов, указанных в index.json.
   * @returns {Promise<Array>} массив проектов (отсортирован по date desc)
   */
  function loadProjects() {
    if (cache) return Promise.resolve(cache);
    if (cachePromise) return cachePromise;

    cachePromise = fetchJson(INDEX_URL)
      .then(function (index) {
        const files = (index && index.files) || [];
        return Promise.all(files.map(fetchJson));
      })
      .then(function (years) {
        const all = [];
        years.forEach(function (y) {
          (y.projects || []).forEach(function (p) { all.push(p); });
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
        console.error('[AlphaProjects] loadProjects failed:', err);
        throw err;
      });

    return cachePromise;
  }

  /** Все уникальные метки (нижний регистр) + количество проектов */
  function getAllLabels() {
    return loadProjects().then(function (all) {
      const map = {};
      all.forEach(function (p) {
        (p.labels || []).forEach(function (l) {
          map[l] = (map[l] || 0) + 1;
        });
      });
      return Object.keys(map).sort().map(function (l) {
        return { label: l, count: map[l] };
      });
    });
  }

  /** Один проект по slug */
  function getBySlug(slug) {
    return loadProjects().then(function (all) {
      return all.find(function (p) { return p.slug === slug; }) || null;
    });
  }

  /** Загрузка тела проекта (.md) */
  function loadContent(project) {
    if (!project || !project.contentUrl) return Promise.resolve('');
    return fetch(project.contentUrl, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + project.contentUrl);
      return r.text();
    });
  }

  /** Форматирование даты: "27 Dec, 2026" */
  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ', ' + d.getUTCFullYear();
  }

  /** Экранирование HTML */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  window.AlphaProjects = {
    loadProjects: loadProjects,
    getAllLabels: getAllLabels,
    getBySlug: getBySlug,
    loadContent: loadContent,
    formatDate: formatDate,
    escapeHtml: escapeHtml
  };
})();