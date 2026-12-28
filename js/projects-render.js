/* =====================================================
   Рендер карточек проектов в #projectsHomeGrid (главная)
   Использует window.AlphaProjects (js/projects.js)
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

  function labelSpan(label) {
    return el('span', { class: 'project-label', text: label.toUpperCase() });
  }

  function buildCard(p, index) {
    const cover = p.cover || {};
    const url = 'project.html?slug=' + encodeURIComponent(p.slug);

    const image = el('div', { class: 'project-card__image' }, [
      el('img', {
        class: 'lazy lazy--loaded',
        src: cover.src || '',
        alt: cover.alt || p.title || '',
        width: cover.width || 200,
        height: cover.height || 160,
        loading: 'lazy'
      })
    ]);

    const title = el('h3', { class: 'project-card__title' }, [
      el('a', { href: url, text: p.title })
    ]);

    const desc = el('p', { class: 'project-card__description', text: p.excerpt || '' });

    const labels = el('div', { class: 'project-card__labels' },
      (p.labels || []).map(labelSpan)
    );

    const content = el('div', { class: 'project-card__content' }, [title, desc, labels]);

    const arrow = el('div', { class: 'project-card__arrow', html:
      '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="var(--bg-color)">' +
      '<path fill="var(--bg-color)" d="m5.99 16.596l8.192-8.192H7.818v-2h9.778v9.778h-2V9.818L7.403 18.01L5.99 16.596Z"/></svg>'
    });

    const colClass = (index < 2)
      ? 'col-6 col-t-12'
      : 'col-4 col-d-6 col-t-12';

    return el('article', {
      class: 'project-card ' + colClass,
      dataset: { labels: (p.labels || []).join(',') }
    }, [image, content, arrow]);
  }

  function init() {
    const grid = document.getElementById('projectsHomeGrid');
    if (!grid || !window.AlphaProjects) return;

    window.AlphaProjects.loadProjects()
      .then(function (projects) {
        if (!projects || !projects.length) {
          grid.innerHTML = '<p class="projects-page__empty">Проектов пока нет.</p>';
          return;
        }
        grid.innerHTML = '';
        projects.slice(0, 5).forEach(function (p, i) {
          grid.appendChild(buildCard(p, i));
        });
      })
      .catch(function (err) {
        console.error('[projects-render]', err);
        grid.innerHTML = '<p class="projects-page__empty">Не удалось загрузить проекты.</p>';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();