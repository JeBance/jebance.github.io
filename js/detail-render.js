/* =====================================================
   Общий рендер детальных страниц: post.html и project.html.
   Тип определяется по <body data-page="post|project">.
   Использует window.AlphaPosts и window.AlphaProjects.
   ===================================================== */
(function () {
  'use strict';

  const PAGE = document.body.dataset.page;
  const IS_POST = PAGE === 'post';
  const IS_PROJECT = PAGE === 'project';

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
  function buildShare(item) {
    const url = window.location.href;
    const title = item.title;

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
  function buildNav(prev, next, baseUrl) {
    const nav = el('div', { class: IS_POST ? 'post-nav' : 'project-nav' });
    const cls = IS_POST ? 'post-nav' : 'project-nav';

    function makeLink(p, label) {
      return el('a', {
        class: cls + '__link',
        href: baseUrl + '?slug=' + encodeURIComponent(p.slug)
      }, [
        el('div', { class: cls + '__box' }, [
          el('span', { class: cls + '__label', text: label }),
          el('h2', { class: cls + '__title', text: p.title })
        ]),
        p.cover && p.cover.src
          ? el('span', { class: cls + '__image' }, [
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

  /* ---------- author ---------- */
  function buildAuthor() {
    const cfg = window.ALPHA || {};
    const login = cfg.author || 'JeBance';
    const avatar = 'https://github.com/' + login + '.png';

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

  /* ---------- links (только проекты) ---------- */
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

  /* ---------- footer recent ---------- */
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

  /* ---------- related ---------- */
  function getRelated(all, current, key) {
    const currentSet = new Set(current[key] || []);
    return all
      .filter(function (p) { return p.slug !== current.slug; })
      .map(function (p) {
        const overlap = (p[key] || []).filter(function (t) { return currentSet.has(t); }).length;
        return { item: p, overlap: overlap };
      })
      .sort(function (a, b) { return b.overlap - a.overlap; })
      .map(function (x) { return x.item; });
  }

  function buildMiniPost(p) {
    const cover = p.cover || {};
    const url = 'post.html?slug=' + encodeURIComponent(p.slug);
    const firstTag = (p.tags && p.tags[0]) ? p.tags[0].toUpperCase() : '';

    return el('div', { class: 'post-mini' }, [
      el('a', { class: 'post-mini__image', href: url }, [
        el('img', {
          class: 'lazy lazy--loaded',
          src: cover.src || '',
          alt: cover.alt || p.title,
          loading: 'lazy'
        })
      ]),
      el('div', { class: 'post-mini__content' }, [
        firstTag ? el('span', { class: 'post-mini__category', text: firstTag }) : null,
        el('h3', { class: 'post-mini__title' }, [
          el('a', { class: 'post-mini__link', href: url, text: p.title })
        ]),
        el('time', {
          class: 'post-mini__date',
          datetime: p.date || '',
          text: window.AlphaPosts.formatDate(p.date)
        })
      ])
    ]);
  }

  function buildArticleCard(p) {
    const cover = p.cover || {};
    const url = 'post.html?slug=' + encodeURIComponent(p.slug);

    const meta = el('div', { class: 'article__meta' }, [
      el('div', { class: 'article__tags' },
        (p.tags || []).map(function (t) {
          return el('a', {
            class: 'article__tag',
            href: 'posts.html?tag=' + encodeURIComponent(t),
            text: t.toUpperCase()
          });
        })
      ),
      el('time', {
        class: 'article__date',
        datetime: p.date || '',
        text: window.AlphaPosts.formatDate(p.date)
      })
    ]);

    const head = el('div', { class: 'article__head' }, [
      p.type === 'video'
        ? el('div', { class: 'video-icon', html:
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
            '<polygon points="40,30 70,50 40,70"></polygon></svg>'
          })
        : null,
      el('a', { class: 'article__image', href: url }, [
        el('img', {
          class: 'lazy lazy--loaded',
          src: cover.src || '',
          alt: cover.alt || p.title,
          loading: 'lazy'
        })
      ])
    ]);

    const content = el('div', { class: 'article__content' }, [
      el('h2', { class: 'article__title' }, [
        el('a', { href: url, text: p.title })
      ]),
      el('p', { class: 'article__excerpt', text: p.excerpt || '' }),
      el('div', { class: 'article__info', text:
        'By ' + (p.author || 'ALPHA') + ' · ' + (p.readingTime || 0) + ' min read'
      })
    ]);

    return el('div', { class: 'article col col-3 col-d-6 col-t-12' }, [
      el('div', { class: 'article__inner' }, [meta, head, content])
    ]);
  }

  /* ---------- code copy ---------- */
  function bindCodeCopy(root) {
    const blocks = root.querySelectorAll('.highlighter-rouge');
    blocks.forEach(function (block) {
      if (block.dataset.copyBound) return;
      block.dataset.copyBound = '1';
      const code = block.querySelector('code');
      if (!code) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = 'Copy';
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(code.textContent).then(function () {
          btn.textContent = 'Copied';
          btn.classList.add('is-copied');
          setTimeout(function () {
            btn.textContent = 'Copy';
            btn.classList.remove('is-copied');
          }, 2000);
        });
      });
      block.appendChild(btn);
    });
  }

  /* =====================================================
     POST
     ===================================================== */
  function renderPost(root, post, html, allPosts, allTags) {
    root.innerHTML = '';

    const mainUrl = 'post.html';
    const idx = allPosts.findIndex(function (p) { return p.slug === post.slug; });
    const prev = idx > 0 ? allPosts[idx - 1] : null;
    const next = idx >= 0 && idx < allPosts.length - 1 ? allPosts[idx + 1] : null;

    const head = el('div', { class: 'post-head' });
    head.appendChild(el('div', { class: 'post-head__top' }, [
      el('div', { class: 'post-tags' },
        (post.tags || []).map(function (t) {
          return el('a', {
            class: 'post-tag',
            href: 'posts.html?tag=' + encodeURIComponent(t),
            text: t.toUpperCase()
          });
        })
      ),
      el('div', { class: 'post-head__meta' }, [
        el('time', { datetime: post.date || '', text: window.AlphaPosts.formatDate(post.date) }),
        el('span', { class: 'post-head__meta-sep', html: '&middot;' }),
        el('span', { class: 'post-head__meta-read', text: (post.readingTime || 0) + ' min read' })
      ])
    ]));
    head.appendChild(el('h1', { class: 'post-title', text: post.title }));
    if (post.excerpt) head.appendChild(el('p', { class: 'post-description', text: post.excerpt }));

    const cover = post.cover || {};
    const coverWrap = cover.src
      ? el('div', { class: 'post-image' }, [
          post.type === 'video'
            ? el('div', { class: 'video-icon', html:
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
                '<polygon points="40,30 70,50 40,70"></polygon></svg>'
              })
            : null,
          el('img', { src: cover.src, alt: cover.alt || post.title, loading: 'eager' })
        ])
      : null;

    const content = el('div', { class: 'post__content', html: html });
    const article = el('article', { class: 'post' }, [content]);

    const share = buildShare(post);
    const nav = (prev || next) ? buildNav(prev, next, mainUrl) : null;

    const relatedAll = getRelated(allPosts, post, 'tags');
    const sidebarRelated = relatedAll.slice(0, 4);
    const bottomRelated = relatedAll.slice(4, 8);
    const bottomList = bottomRelated.length ? bottomRelated : sidebarRelated;

    const toc = buildToc(content);
    const author = buildAuthor();

    const relatedWidget = sidebarRelated.length
      ? el('div', { class: 'widget widget-related-posts' }, [
          el('div', { class: 'widget__header' }, [
            el('span', { class: 'widget__title', text: 'Похожие записи' })
          ]),
          el('div', { class: 'post-mini-list' }, sidebarRelated.map(buildMiniPost))
        ])
      : null;

    const tagsWidget = allTags.length
      ? el('div', { class: 'widget widget-tags' }, [
          el('div', { class: 'widget__header' }, [
            el('span', { class: 'widget__title', text: 'Теги' })
          ]),
          el('div', { class: 'tag-cloud' }, allTags.map(function (t) {
            return el('a', {
              class: 'tag-cloud__link',
              href: 'posts.html?tag=' + encodeURIComponent(t),
              html: t.toUpperCase() + ' <span>' + countTag(t) + '</span>'
            });
          }))
        ])
      : null;

    function countTag(tag) {
      return allPosts.filter(function (p) { return (p.tags || []).indexOf(tag) !== -1; }).length;
    }

    const stats = buildStats([
      ['Всего записей:', String(allPosts.length)],
      ['Тегов:', String(allTags.length)],
      ['С:', '2026']
    ]);

    const sidebarInner = el('aside', { class: 'sidebar' });
    if (toc) sidebarInner.appendChild(toc);
    if (relatedWidget) sidebarInner.appendChild(relatedWidget);
    if (tagsWidget) sidebarInner.appendChild(tagsWidget);
    sidebarInner.appendChild(author);
    sidebarInner.appendChild(stats);

    const main = el('div', { class: 'post-page__main col-8 col-d-12' }, [
      coverWrap,
      article,
      share,
      nav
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

    const relatedSection = bottomList.length
      ? el('section', { class: 'section related-posts' }, [
          el('div', { class: 'section__header' }, [
            el('div', { class: 'section__info' }, [
              el('h2', { class: 'section__title', text: 'Похожие' })
            ])
          ]),
          el('div', { class: 'grid grid-gap-7' }, bottomList.map(buildArticleCard))
        ])
      : null;

    root.appendChild(crumbs);
    root.appendChild(head);
    root.appendChild(grid);
    if (relatedSection) root.appendChild(relatedSection);

    bindCodeCopy(root);
  }

  /* =====================================================
     PROJECT
     ===================================================== */
  function renderProject(root, project, html, allProjects, allLabels) {
    root.innerHTML = '';

    const mainUrl = 'project.html';
    const idx = allProjects.findIndex(function (p) { return p.slug === project.slug; });
    const prev = idx > 0 ? allProjects[idx - 1] : null;
    const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

    const head = el('div', { class: 'project-head' });
    head.appendChild(el('div', { class: 'project-head__top' }, [
      el('div', { class: 'project-labels' },
        (project.labels || []).map(function (l) {
          return el('span', { class: 'project-labels__item', text: l.toUpperCase() });
        })
      ),
      el('div', { class: 'project-head__meta' }, [
        el('time', { datetime: project.date || '', text: window.AlphaProjects.formatDate(project.date) })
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

    const share = buildShare(project);
    const nav = (prev || next) ? buildNav(prev, next, mainUrl) : null;

    const toc = buildToc(content);
    const author = buildAuthor();
    const links = buildLinks(project);
    const stats = buildStats([
      ['Всего проектов:', String(allProjects.length)],
      ['Технологий:', String(allLabels.length)],
      ['С:', '2026']
    ]);

    const sidebarInner = el('aside', { class: 'sidebar' });
    if (toc) sidebarInner.appendChild(toc);
    sidebarInner.appendChild(author);
    if (links) sidebarInner.appendChild(links);
    sidebarInner.appendChild(stats);

    const main = el('div', { class: 'project-page__main col-8 col-d-12' }, [
      coverWrap,
      article,
      share,
      nav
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

    bindCodeCopy(root);
  }

  /* =====================================================
     INIT
     ===================================================== */
  function init() {
    if (!IS_POST && !IS_PROJECT) return;

    const root = document.getElementById(IS_POST ? 'postRoot' : 'projectRoot');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (!slug) {
      renderError(root, 'Не указан slug.');
      return;
    }

    if (IS_POST && !window.AlphaPosts) {
      renderError(root, 'Не удалось загрузить загрузчик постов.');
      return;
    }
    if (IS_PROJECT && !window.AlphaProjects) {
      renderError(root, 'Не удалось загрузить загрузчик проектов.');
      return;
    }

    if (IS_POST) {
      Promise.all([
        window.AlphaPosts.loadPosts(),
        window.AlphaPosts.getAllTags(),
        window.AlphaPosts.getBySlug(slug)
      ]).then(function (res) {
        const allPosts = res[0];
        const allTags = res[1];
        const post = res[2];

        if (!post) {
          renderError(root, 'Запись не найдена: ' + slug);
          return;
        }

        document.title = post.title + ' — ALPHA';
        setMeta(post);

        renderFooterRecent();

        return window.AlphaPosts.loadContent(post).then(function (md) {
          const html = renderMarkdown(md);
          renderPost(root, post, html, allPosts, allTags);
        });
      }).catch(function (err) {
        console.error('[detail-render]', err);
        renderError(root, 'Не удалось загрузить запись.');
      });
    }

    if (IS_PROJECT) {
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

        document.title = project.title + ' — ALPHA';
        setMeta(project);

        renderFooterRecent();

        return window.AlphaProjects.loadContent(project).then(function (md) {
          const html = renderMarkdown(md);
          renderProject(root, project, html, allProjects, allLabels);
        });
      }).catch(function (err) {
        console.error('[detail-render]', err);
        renderError(root, 'Не удалось загрузить проект.');
      });
    }
  }

  function renderMarkdown(md) {
    let html;
    try {
      html = window.marked ? window.marked.parse(md) : '<pre>' + escapeHtml(md) + '</pre>';
    } catch (e) {
      html = '<pre>' + escapeHtml(md) + '</pre>';
    }

    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    tmp.querySelectorAll('pre > code').forEach(function (code) {
      const pre = code.parentElement;
      const wrap = document.createElement('div');
      wrap.className = 'highlighter-rouge';
      const hl = document.createElement('div');
      hl.className = 'highlight';
      pre.parentNode.insertBefore(wrap, pre);
      hl.appendChild(pre);
      wrap.appendChild(hl);
    });

    return tmp.innerHTML;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setMeta(item) {
    const desc = item.excerpt || item.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const base = IS_POST ? 'post.html' : 'project.html';
      canonical.setAttribute('href', 'https://jebance.github.io/' + base + '?slug=' + encodeURIComponent(item.slug));
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', item.title + ' — ALPHA');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg && item.cover && item.cover.src) ogImg.setAttribute('content', item.cover.src);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();