/* =====================================================
   projects.html: список проектов, фильтр по меткам,
   сортировка по дате, счётчик, сайдбар.
   Использует window.AlphaProjects (js/projects.js).
   ===================================================== */
(function () {
  'use strict';

  let allProjects = [];
  let allLabels = [];      // [{label, count}]
  let activeLabel = null;  // null = все
  let sortOrder = 'newest'; // newest | oldest

  /* ---------- helpers ---------- */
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

  function projectUrl(p) {
    return 'project.html?slug=' + encodeURIComponent(p.slug);
  }

  function labelSpan(label) {
    return el('span', { class: 'project-label', text: label.toUpperCase() });
  }

  /* ---------- карточка проекта ---------- */
  function buildCard(p, index) {
    const cover = p.cover || {};
    const url = projectUrl(p);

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
      class: 'project-card ' + colClass + ' animate',
      dataset: { labels: (p.labels || []).join(',') }
    }, [image, content, arrow]);
  }

  /* ---------- фильтрация + сортировка ---------- */
  function getFiltered() {
    let list = allProjects.slice();

    if (activeLabel) {
      list = list.filter(function (p) {
        return (p.labels || []).indexOf(activeLabel) !== -1;
      });
    }

    list.sort(function (a, b) {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });

    return list;
  }

  function renderGrid() {
    const grid = document.getElementById('projectsGrid');
    const empty = document.getElementById('projectsEmpty');
    const count = document.getElementById('projectsCount');
    if (!grid) return;

    const list = getFiltered();

    grid.innerHTML = '';
    list.forEach(function (p, i) { grid.appendChild(buildCard(p, i)); });

    if (empty) empty.classList.toggle('is-hidden', list.length !== 0);

    if (count) {
      count.textContent = list.length + ' ' + pluralProjects(list.length);
    }
  }

  function pluralProjects(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'проект';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'проекта';
    return 'проектов';
  }

  /* ---------- сайдбар: технологии ---------- */
  function renderLabels() {
    const box = document.getElementById('projectLabels');
    if (!box) return;
    box.innerHTML = '';

    allLabels.forEach(function (item) {
      const link = el('a', {
        href: 'projects.html?label=' + encodeURIComponent(item.label),
        class: 'tag-cloud__link' + (activeLabel === item.label ? ' is-active' : ''),
        'data-filter': item.label
      }, [
        item.label.toUpperCase() + ' ',
        el('span', { text: String(item.count) })
      ]);

      link.addEventListener('click', function (e) {
        e.preventDefault();
        activeLabel = (activeLabel === item.label) ? null : item.label;
        renderLabels();
        renderGrid();
      });

      box.appendChild(link);
    });
  }

  /* ---------- сайдбар: статистика ---------- */
  function renderStats() {
    const box = document.getElementById('projectStats');
    if (!box) return;
    box.innerHTML = '';

    const rows = [
      ['Всего проектов:', String(allProjects.length)],
      ['Технологий:', String(allLabels.length)],
      ['С:', '2026']
    ];

    rows.forEach(function (r) {
      box.appendChild(el('div', { class: 'stats-item' }, [
        el('span', { class: 'stats-label', text: r[0] }),
        el('span', { class: 'stats-value', text: r[1] })
      ]));
    });
  }

  /* ---------- футер: recent posts ---------- */
  function renderFooterRecent() {
    const box = document.getElementById('footerRecentPosts');
    if (!box || !window.AlphaPosts) return;

    window.AlphaPosts.loadPosts().then(function (posts) {
      box.innerHTML = '';
      posts.slice(0, 3).forEach(function (p) {
        box.appendChild(el('li', { class: 'footer-recent__item' }, [
          el('h3', { class: 'footer-recent__title' }, [
            el('a', {
              class: 'footer-recent__link',
              href: 'post.html?slug=' + encodeURIComponent(p.slug),
              text: p.title
            })
          ])
        ]));
      });
    }).catch(function () {});
  }

  /* ---------- init ---------- */
  function init() {
    if (!window.AlphaProjects) return;

    const params = new URLSearchParams(window.location.search);
    const labelFromUrl = (params.get('label') || '').toLowerCase();
    if (labelFromUrl) activeLabel = labelFromUrl;

    Promise.all([
      window.AlphaProjects.loadProjects(),
      window.AlphaProjects.getAllLabels()
    ]).then(function (res) {
      allProjects = res[0];
      allLabels = res[1];

      if (activeLabel && !allLabels.some(function (x) { return x.label === activeLabel; })) {
        activeLabel = null;
      }

      renderLabels();
      renderGrid();
      renderStats();
      renderFooterRecent();

      const sortBtn = document.getElementById('projectsSort');
      if (sortBtn) {
        sortBtn.addEventListener('click', function () {
          sortOrder = (sortOrder === 'newest') ? 'oldest' : 'newest';
          sortBtn.dataset.order = sortOrder;
          sortBtn.textContent = 'Сортировка: ' + (sortOrder === 'newest' ? 'новые' : 'старые');
          renderGrid();
        });
      }
    }).catch(function (err) {
      console.error('[projects-list-render]', err);
      const grid = document.getElementById('projectsGrid');
      if (grid) grid.innerHTML = '<p class="projects-page__empty">Не удалось загрузить проекты.</p>';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();