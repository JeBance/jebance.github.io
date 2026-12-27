/* =====================================================
   preview.html: полноценная страница предпросмотра.
   Читает localStorage['alpha-preview'] = {
     type: 'post' | 'project',
     title, slug, date, excerpt, tags/labels, author,
     readingTime, cover: {src, alt}, content (Markdown)
   }
   ===================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'alpha-preview';

  /* ---------- helpers ---------- */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'dataset') Object.assign(node.dataset, attrs[k]);
        else if (k === 'onclick') node.onclick = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function getPreview() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function renderError(root, msg) {
    root.innerHTML = '';
    root.appendChild(el('p', { class: 'posts-page__empty', text: msg }));
  }

  /* ---------- TOC ---------- */
  function buildToc(contentEl) {
    const headings = contentEl.querySelectorAll('h2, h3');
    if (!headings.length) return null;
    const list = el('ol', { class: 'widget-toc__list' });
    let idx = 0;
    headings.forEach(function (h) {
      idx++;
      let id = h.id;
      if (!id) { id = 'h-' + idx; h.id = id; }
      list.appendChild(el('li', {}, [
        el('a', { href: '#' + id, text: h.textContent })
      ]));
    });
    return el('div', { class: 'widget widget-toc' }, [
      el('div', { class: 'widget__header' }, [
        el('span', { class: 'widget__title', text: 'Содержание' })
      ]),
      el('nav', { class: 'widget-toc__nav' }, [list])
    ]);
  }

  /* ---------- author ---------- */
  function buildAuthor() {
    const cfg = window.ALPHA || {};
    const login = cfg.author || 'JeBance';
    const avatar = 'https://github.com/' + login + '.png';
    const socials = (cfg.social || []).map(function (s) {
      return el('li', {}, [
        el('a', {
          href: s.link, target: '_blank', rel: 'noopener', 'aria-label': s.name,
          html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i>'
        })
      ]);
    });
    const body = el('div', { class: 'widget-author__body' }, [
      el('a', { href: 'about.html', class: 'widget-author__image' }, [
        el('img', { class: 'lazy lazy--loaded', src: avatar, alt: cfg.author || 'ALPHA', loading: 'lazy' })
      ]),
      el('a', { href: 'about.html', class: 'widget-author__name', text: cfg.author || 'ALPHA' }),
      el('span', { class: 'widget-author__role', text: cfg.aboutRole || '' }),
      cfg.aboutShort ? el('p', { class: 'widget-author__bio', text: cfg.aboutShort }) : null,
      el('ul', { class: 'widget-author__social list-reset' }, socials)
    ]);
    return el('div', { class: 'widget widget-author' }, [
      el('div', { class: 'widget__header' }, [
        el('span', { class: 'widget__title', text: 'Автор' })
      ]),
      body
    ]);
  }

  /* ---------- stats ---------- */
  function buildStats(rows) {
    const list = el('div', { class: 'stats-list' }, rows.map(function (r) {
      return el('div', { class: 'stats-item' }, [
        el('span', { class: 'stats-label', text: r[0] }),
        el('span', { class: 'stats-value', text: r[1] })
      ]);
    }));
    return el('div', { class: 'widget widget-stats' }, [
      el('div', { class: 'widget__header' }, [
        el('span', { class: 'widget__title', text: 'Статистика' })
      ]),
      list
    ]);
  }

  /* ---------- render post ---------- */
  function renderPost(root, post, html) {
    root.innerHTML = '';
    const isVideo = post.type === 'video';

    const head = el('div', { class: 'post-head' });
    head.appendChild(el('div', { class: 'post-head__top' }, [
      el('div', { class: 'post-tags' },
        (post.tags || []).map(function (t) {
          return el('span', { class: 'post-tag', text: t.toUpperCase() });
        })
      ),
      el('div', { class: 'post-head__meta' }, [
        el('time', { datetime: post.date || '', text: post.date || '' }),
        el('span', { class: 'post-head__meta-sep', html: '&middot;' }),
        el('span', { class: 'post-head__meta-read', text: (post.readingTime || 0) + ' min read' })
      ])
    ]));
    head.appendChild(el('h1', { class: 'post-title', text: post.title }));
    if (post.excerpt) head.appendChild(el('p', { class: 'post-description', text: post.excerpt }));

    const cover = post.cover || {};
    const coverWrap = cover.src
      ? el('div', { class: 'post-image' }, [
          isVideo ? el('div', { class: 'video-icon', html:
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
            '<polygon points="40,30 70,50 40,70"></polygon></svg>'
          }) : null,
          el('img', { src: cover.src, alt: cover.alt || post.title, loading: 'eager' })
        ])
      : null;

    const content = el('div', { class: 'post__content', html: html });
    const article = el('article', { class: 'post' }, [content]);

    const toc = buildToc(content);
    const author = buildAuthor();
    const stats = buildStats([
      ['Всего записей:', String((window.AlphaPosts && window.AlphaPosts.loadPosts ? '—' : '—'))],
      ['Тегов:', '—'],
      ['С:', '2026']
    ]);

    const sidebarInner = el('aside', { class: 'sidebar' });
    if (toc) sidebarInner.appendChild(toc);
    sidebarInner.appendChild(author);
    sidebarInner.appendChild(stats);

    const main = el('div', { class: 'post-page__main col-8 col-d-12' }, [
      coverWrap, article
    ]);
    const sidebar = el('div', { class: 'post-page__sidebar col-4 col-d-12' }, [sidebarInner]);
    const grid = el('div', { class: 'grid grid-gap-7' }, [main, sidebar]);

    const crumbs = el('nav', { class: 'page-breadcrumb' }, [
      el('a', { href: 'index.html', class: 'page-breadcrumb__item', text: 'Главная' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('a', { href: 'posts.html', class: 'page-breadcrumb__item', text: 'Записи' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('span', { class: 'page-breadcrumb__item is-active', text: post.title })
    ]);

    root.appendChild(crumbs);
    root.appendChild(head);
    root.appendChild(grid);
  }

  /* ---------- render project ---------- */
  function renderProject(root, project, html) {
    root.innerHTML = '';

    const head = el('div', { class: 'project-head' });
    head.appendChild(el('div', { class: 'project-head__top' }, [
      el('div', { class: 'project-labels' },
        (project.labels || []).map(function (l) {
          return el('span', { class: 'project-labels__item', text: l.toUpperCase() });
        })
      ),
      el('div', { class: 'project-head__meta' }, [
        el('time', { datetime: project.date || '', text: project.date || '' })
      ])
    ]));
    head.appendChild(el('h1', { class: 'project-title', text: project.title }));
    if (project.excerpt) head.appendChild(el('p', { class: 'project-description', text: project.excerpt }));

    const cover = project.cover || {};
    const coverWrap = cover.src
      ? el('div', { class: 'project-image' }, [
          el('img', { src: cover.src, alt: cover.alt || project.title, loading: 'eager' })
        ])
      : null;

    const content = el('div', { class: 'project-content', html: html });
    const article = el('article', { class: 'project' }, [content]);

    const toc = buildToc(content);
    const author = buildAuthor();
    const stats = buildStats([
      ['Всего проектов:', '—'],
      ['Технологий:', '—'],
      ['С:', '2026']
    ]);

    const sidebarInner = el('aside', { class: 'sidebar' });
    if (toc) sidebarInner.appendChild(toc);
    sidebarInner.appendChild(author);
    sidebarInner.appendChild(stats);

    const main = el('div', { class: 'project-page__main col-8 col-d-12' }, [
      coverWrap, article
    ]);
    const sidebar = el('div', { class: 'project-page__sidebar col-4 col-d-12' }, [sidebarInner]);
    const grid = el('div', { class: 'grid grid-gap-7' }, [main, sidebar]);

    const crumbs = el('nav', { class: 'page-breadcrumb' }, [
      el('a', { href: 'index.html', class: 'page-breadcrumb__item', text: 'Главная' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('a', { href: 'projects.html', class: 'page-breadcrumb__item', text: 'Проекты' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('span', { class: 'page-breadcrumb__item is-active', text: project.title })
    ]);

    root.appendChild(crumbs);
    root.appendChild(head);
    root.appendChild(grid);
  }

  /* ---------- init ---------- */
  function init() {
    const root = document.getElementById('previewRoot');
    if (!root) return;

    const data = getPreview();
    if (!data) {
      renderError(root, 'Нет данных для предпросмотра. Откройте CMS → заполните форму → «Предпросмотр».');
      return;
    }

    const md = data.content || '';
    let html = '';
    try {
      html = window.marked ? window.marked.parse(md) : '<pre>' + md + '</pre>';
    } catch (e) {
      html = '<pre>' + md + '</pre>';
    }

    document.title = (data.title || 'Предпросмотр') + ' — ALPHA';

    if (data.type === 'project') {
      renderProject(root, data, html);
    } else {
      renderPost(root, data, html);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();