/* =====================================================
   Страница project.html: slug из URL, проект из JSON,
   .md → Markdown, TOC, share, prev/next, сайдбар.
   ===================================================== */
(function () {
  'use strict';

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

  function slugify(str) {
    return String(str)
      .toLowerCase()
      .replace(/[^a-z0-9а-яё\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  function renderError(root, msg) {
    root.innerHTML = '';
    root.appendChild(el('p', { class: 'projects-page__empty', text: msg }));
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
      if (!id) {
        id = 'h-' + idx;
        h.id = id;
      }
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

  /* ---------- share ---------- */
  function buildShare(post) {
    const url = window.location.href;
    const title = post.title;

    function copyBtn() {
      return el('li', { class: 'share__item' }, [
        el('button', {
          class: 'share__link',
          type: 'button',
          'aria-label': 'Copy link',
          html: '<i class="fa-solid fa-link"></i>',
          onclick: function () {
            const btn = this;
            navigator.clipboard.writeText(url).then(function () {
              btn.innerHTML = '<i class="fa-solid fa-check"></i>';
              setTimeout(function () {
                btn.innerHTML = '<i class="fa-solid fa-link"></i>';
              }, 1500);
            });
          }
        })
      ]);
    }

    return el('div', { class: 'share' }, [
      el('div', { class: 'share__title', text: 'Поделиться:' }),
      el('ul', { class: 'share__list list-reset' }, [
        el('li', { class: 'share__item' }, [
          el('a', {
            class: 'share__link share__telegram',
            href: 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title),
            target: '_blank', rel: 'noopener', title: 'Telegram',
            html: '<i class="fa-brands fa-telegram"></i>'
          })
        ]),
        el('li', { class: 'share__item' }, [
          el('a', {
            class: 'share__link share__vk',
            href: 'https://vk.com/share.php?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title),
            target: '_blank', rel: 'noopener', title: 'VK',
            html: '<i class="fa-brands fa-vk"></i>'
          })
        ]),
        copyBtn()
      ])
    ]);
  }

  /* ---------- prev/next ---------- */
  function buildNav(prev, next) {
    const nav = el('div', { class: 'project-nav' });

    function makeLink(p, label) {
      return el('a', {
        class: 'project-nav__link',
        href: 'project.html?slug=' + encodeURIComponent(p.slug)
      }, [
        el('div', { class: 'project-nav__box' }, [
          el('span', { class: 'project-nav__label', text: label }),
          el('h2', { class: 'project-nav__title', text: p.title })
        ]),
        p.cover && p.cover.src
          ? el('span', { class: 'project-nav__image' }, [
              el('img', {
                class: 'lazy lazy--loaded',
                src: p.cover.src,
                alt: p.cover.alt || p.title,
                loading: 'lazy'
              })
            ])
          : null
      ]);
    }

    if (prev) nav.appendChild(makeLink(prev, '← Предыдущий'));
    if (next) nav.appendChild(makeLink(next, 'Следующий →'));

    return nav;
  }

  /* ---------- сайдбар: author ---------- */
  function buildAuthor() {
    const cfg = window.ALPHA || {};
    const avatar = 'img/hero.jpg';

    const socials = (cfg.social || []).map(function (s) {
      return el('li', {}, [
        el('a', {
          href: s.link,
          target: '_blank',
          rel: 'noopener',
          'aria-label': s.name,
          html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i>'
        })
      ]);
    });

    const body = el('div', { class: 'widget-author__body' }, [
      el('a', { href: 'about.html', class: 'widget-author__image' }, [
        el('img', {
          class: 'lazy lazy--loaded',
          src: avatar,
          alt: cfg.author || 'ALPHA',
          loading: 'lazy'
        })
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

  /* ---------- сайдбар: links ---------- */
  function buildLinks(project) {
    const links = project.links || {};
    const items = [];

    if (links.repo) items.push({ label: 'Репозиторий', href: links.repo, icon: 'fa-brands fa-github' });
    if (links.demo) items.push({ label: 'Демо', href: links.demo, icon: 'fa-solid fa-play' });
    if (links.website) items.push({ label: 'Сайт', href: links.website, icon: 'fa-solid fa-link' });

    if (!items.length) return null;

    const list = el('div', { class: 'footer-nav__list' }, items.map(function (it) {
      return el('a', {
        class: 'footer-nav__link',
        href: it.href,
        target: '_blank',
        rel: 'noopener'
      }, [
        el('i', { class: it.icon, style: 'margin-right:8px;' }),
        it.label
      ]);
    }));

    return el('div', { class: 'widget widget-links' }, [
      el('div', { class: 'widget__header' }, [
        el('span', { class: 'widget__title', text: 'Ссылки' })
      ]),
      el('div', { style: 'padding:16px 20px;' }, [list])
    ]);
  }

  /* ---------- сайдбар: stats ---------- */
  function buildStats(allProjects, allLabels) {
    const rows = [
      ['Всего проектов:', String(allProjects.length)],
      ['Технологий:', String(allLabels.length)],
      ['С:', '2026']
    ];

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

  /* ---------- рендер страницы ---------- */
  function renderProject(root, project, html, allProjects, allLabels) {
    root.innerHTML = '';

    /* --- шапка --- */
    const head = el('div', { class: 'project-head' });

    const top = el('div', { class: 'project-head__top' }, [
      el('div', { class: 'project-labels' },
        (project.labels || []).map(function (l) {
          return el('span', { class: 'project-labels__item', text: l.toUpperCase() });
        })
      ),
      el('div', { class: 'project-head__meta' }, [
        el('time', {
          datetime: project.date || '',
          text: window.AlphaProjects.formatDate(project.date)
        })
      ])
    ]);

    head.appendChild(top);
    head.appendChild(el('h1', { class: 'project-title', text: project.title }));
    if (project.excerpt) head.appendChild(el('p', { class: 'project-description', text: project.excerpt }));

    /* --- обложка --- */
    const cover = project.cover || {};
    const coverWrap = cover.src
      ? el('div', { class: 'project-image' }, [
          el('img', { src: cover.src, alt: cover.alt || project.title, loading: 'eager' })
        ])
      : null;

    /* --- контент --- */
    const content = el('div', { class: 'project-content', html: html });
    const article = el('article', { class: 'project' }, [content]);

    /* --- share --- */
    const share = buildShare(project);

    /* --- prev/next --- */
    const idx = allProjects.findIndex(function (p) { return p.slug === project.slug; });
    const prev = idx > 0 ? allProjects[idx - 1] : null;
    const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;
    const nav = (prev || next) ? buildNav(prev, next) : null;

    /* --- сетка: main + sidebar --- */
    const main = el('div', { class: 'project-page__main col-8 col-d-12' }, [
      coverWrap,
      article,
      share,
      nav
    ]);

    const toc = buildToc(content);
    const author = buildAuthor();
    const links = buildLinks(project);
    const stats = buildStats(allProjects, allLabels);

    const sidebarInner = el('aside', { class: 'sidebar' });
    if (toc) sidebarInner.appendChild(toc);
    sidebarInner.appendChild(author);
    if (links) sidebarInner.appendChild(links);
    sidebarInner.appendChild(stats);

    const sidebar = el('div', { class: 'project-page__sidebar col-4 col-d-12' }, [sidebarInner]);

    const grid = el('div', { class: 'grid grid-gap-7' }, [main, sidebar]);

    root.appendChild(head);
    root.appendChild(grid);
  }

  /* ---------- init ---------- */
  function init() {
    if (!window.AlphaProjects) return;

    const root = document.getElementById('projectRoot');
    const crumb = document.getElementById('crumbCurrent');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (!slug) {
      renderError(root, 'Не указан slug проекта. Откройте, например: project.html?slug=stories-from-the-command-line');
      return;
    }

    Promise.all([
      window.AlphaProjects.loadProjects(),
      window.AlphaProjects.getAllLabels(),
      window.AlphaProjects.getBySlug(slug)
    ]).then(function (res) {
      const allProjects = res[0];
      const allLabels = res[1];
      const project = res[2];

      if (!project) {
        renderError(root, 'Проект не найден: ' + slug);
        return;
      }

      // <title> и meta
      document.title = project.title + ' — ALPHA';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', project.excerpt || project.title);
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', 'https://jebance.github.io/project.html?slug=' + encodeURIComponent(project.slug));
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', project.title + ' — ALPHA');
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', project.excerpt || project.title);
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg && project.cover && project.cover.src) ogImg.setAttribute('content', project.cover.src);

      if (crumb) crumb.textContent = project.title;

      renderFooterRecent();

      return window.AlphaProjects.loadContent(project).then(function (md) {
        let html = '';
        try {
          html = window.marked ? window.marked.parse(md) : '<pre>' + window.AlphaProjects.escapeHtml(md) + '</pre>';
        } catch (e) {
          html = '<pre>' + window.AlphaProjects.escapeHtml(md) + '</pre>';
        }
        renderProject(root, project, html, allProjects, allLabels);
      });
    }).catch(function (err) {
      console.error('[project-render]', err);
      renderError(root, 'Не удалось загрузить проект.');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();