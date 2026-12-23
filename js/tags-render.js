/* =====================================================
   tags.html: два режима —
   - без ?tag= : индекс всех тегов (сетка)
   - с ?tag=  : посты по тегу (список + сортировка)
   Сайдбар: Рекомендуем (4 случайных поста).
   ===================================================== */
(function () {
  'use strict';

  let allPosts = [];
  let allTags = [];
  let activeTag = null;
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

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function postUrl(p) {
    return 'post.html?slug=' + encodeURIComponent(p.slug);
  }

  function tagUrlOnTags(tag) {
    return 'tags.html?tag=' + encodeURIComponent(tag);
  }

  function tagUrlOnPosts(tag) {
    return 'posts.html?tag=' + encodeURIComponent(tag);
  }

  /* ---------- карточка поста (.post-list__item) ---------- */
  function buildPostItem(post) {
    const cover = post.cover || {};
    const url = postUrl(post);

    const imageLink = el('a', { class: 'post-list__image', href: url }, []);

    if (post.type === 'video') {
      imageLink.appendChild(el('div', { class: 'video-icon', html:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<polygon points="40,30 70,50 40,70"></polygon></svg>'
      }));
    }

    imageLink.appendChild(el('img', {
      class: 'lazy lazy--loaded',
      src: cover.src || '',
      alt: cover.alt || post.title || '',
      loading: 'lazy'
    }));

    const meta = el('div', { class: 'post-list__meta' }, [
      el('time', {
        class: 'post-list__date',
        datetime: post.date || '',
        text: window.AlphaPosts.formatDate(post.date)
      }),
      el('span', { class: 'post-list__dot', html: '&middot;' }),
      el('span', { class: 'post-list__minutes', text: (post.readingTime || 0) + ' min read' })
    ]);

    const title = el('h2', { class: 'post-list__title' }, [
      el('a', { href: url, text: post.title })
    ]);

    const excerpt = el('p', { class: 'post-list__excerpt', text: post.excerpt || '' });

    const tags = el('div', { class: 'post-list__tags' },
      (post.tags || []).map(function (t) {
        return el('a', {
          class: 'post-tag',
          href: tagUrlOnPosts(t),
          text: t.toUpperCase()
        });
      })
    );

    const content = el('div', { class: 'post-list__content' }, [meta, title, excerpt, tags]);

    return el('article', {
      class: 'post-list__item animate',
      dataset: { tags: (post.tags || []).join(',') }
    }, [imageLink, content]);
  }

  /* ---------- карточка индекса тега ---------- */
  function buildIndexItem(tag, count) {
    return el('a', {
      class: 'tags-page__index-item',
      href: tagUrlOnTags(tag)
    }, [
      el('span', { class: 'tags-page__index-name', text: tag.toUpperCase() }),
      el('span', { class: 'tags-page__index-count', text: String(count) })
    ]);
  }

  /* ---------- сайдбар: recommended ---------- */
  function buildMiniPost(p) {
    const cover = p.cover || {};
    const url = postUrl(p);
    const firstTag = (p.tags && p.tags[0]) ? p.tags[0].toUpperCase() : '';

    return el('div', { class: 'post-mini' }, [
      el('a', { class: 'post-mini__image', href: url }, [
        el('img', {
          class: 'lazy lazy--loaded',
          src: cover.src || '',
          alt: cover.alt || p.title || '',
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

  function buildSidebar() {
    const inner = el('aside', { class: 'sidebar' });
    const box = el('div', { class: 'post-mini-list' });
    shuffle(allPosts).slice(0, 4).forEach(function (p) {
      box.appendChild(buildMiniPost(p));
    });
    inner.appendChild(el('div', { class: 'widget widget-featured-posts' }, [
      el('div', { class: 'widget__header' }, [
        el('span', { class: 'widget__title', text: 'Рекомендуем' })
      ]),
      box
    ]));
    return inner;
  }

  /* ---------- индекс тегов ---------- */
  function renderIndex(root) {
    const crumbs = el('nav', { class: 'page-breadcrumb' }, [
      el('a', { href: 'index.html', class: 'page-breadcrumb__item', text: 'Главная' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('span', { class: 'page-breadcrumb__item is-active', text: 'Тэги' })
    ]);

    const head = el('div', { class: 'tags-page__head' }, [
      el('h1', { class: 'tags-page__title', html: 'Все <span>тэги.</span>' }),
      el('p', { class: 'tags-page__description', text: 'Все тэги. Выберите тему.' })
    ]);

    const list = el('div', { class: 'tags-page__index-list' },
      allTags.map(function (t) {
        const count = allPosts.filter(function (p) {
          return (p.tags || []).indexOf(t) !== -1;
        }).length;
        return buildIndexItem(t, count);
      })
    );

    const main = el('div', { class: 'tags-page__main col-8 col-d-12' }, [
      el('div', { class: 'tags-page__index' }, [list])
    ]);

    const sidebar = el('div', { class: 'tags-page__sidebar col-4 col-d-12' }, [buildSidebar()]);

    const grid = el('div', { class: 'grid grid-gap-7' }, [main, sidebar]);

    root.innerHTML = '';
    root.appendChild(crumbs);
    root.appendChild(head);
    root.appendChild(grid);

    document.title = 'Тэги — ALPHA';
  }

  /* ---------- посты по тегу ---------- */
  function renderTag(root, tag) {
    const tagUpper = tag.toUpperCase();

    const crumbs = el('nav', { class: 'page-breadcrumb' }, [
      el('a', { href: 'index.html', class: 'page-breadcrumb__item', text: 'Главная' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('a', { href: 'tags.html', class: 'page-breadcrumb__item', text: 'Тэги' }),
      el('span', { class: 'page-breadcrumb__separator', html: '&gt;' }),
      el('span', { class: 'page-breadcrumb__item is-active', text: tagUpper })
    ]);

    const head = el('div', { class: 'tags-page__head' }, [
      el('h1', { class: 'tags-page__title', html: 'Тег: <span>' + tagUpper + '.</span>' }),
      el('p', { class: 'tags-page__description', html: 'Все записи с тегом <span>' + tagUpper + '</span>.' })
    ]);

    const filtered = allPosts.filter(function (p) {
      return (p.tags || []).indexOf(tag) !== -1;
    }).slice().sort(function (a, b) {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });

    const countBadge = el('span', {
      class: 'filter-tab is-active tags-page__count-badge',
      text: 'Записей: ' + filtered.length
    });

    const sortBtn = el('button', {
      type: 'button',
      class: 'filter-tab tags-page__sort',
      'data-order': sortOrder,
      text: 'Сортировка: ' + (sortOrder === 'newest' ? 'новые' : 'старые')
    });

    sortBtn.addEventListener('click', function () {
      sortOrder = (sortOrder === 'newest') ? 'oldest' : 'newest';
      renderTag(root, tag);
    });

    const controls = el('div', { class: 'tags-page__controls' }, [countBadge, sortBtn]);

    const list = el('div', { class: 'post-list tags-page__list' },
      filtered.map(buildPostItem)
    );

    const main = el('div', { class: 'tags-page__main col-8 col-d-12' }, [
      el('div', { class: 'tags-page__group' }, [list])
    ]);

    const sidebar = el('div', { class: 'tags-page__sidebar col-4 col-d-12' }, [buildSidebar()]);

    const grid = el('div', { class: 'grid grid-gap-7' }, [main, sidebar]);

    root.innerHTML = '';
    root.appendChild(crumbs);
    root.appendChild(head);
    root.appendChild(controls);
    root.appendChild(grid);

    document.title = 'Тэг: ' + tagUpper;
  }

  /* ---------- футер: recent ---------- */
  function renderFooterRecent() {
    const box = document.getElementById('footerRecentPosts');
    if (!box) return;
    box.innerHTML = '';
    allPosts.slice(0, 3).forEach(function (p) {
      box.appendChild(el('li', { class: 'footer-recent__item' }, [
        el('h3', { class: 'footer-recent__title' }, [
          el('a', {
            class: 'footer-recent__link',
            href: postUrl(p),
            text: p.title
          })
        ])
      ]));
    });
  }

  /* ---------- init ---------- */
  function init() {
    if (!window.AlphaPosts) return;

    const root = document.getElementById('tagsRoot');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const tagFromUrl = (params.get('tag') || '').toLowerCase();

    Promise.all([
      window.AlphaPosts.loadPosts(),
      window.AlphaPosts.getAllTags()
    ]).then(function (res) {
      allPosts = res[0];
      allTags = res[1];

      renderFooterRecent();

      if (tagFromUrl && allTags.indexOf(tagFromUrl) !== -1) {
        activeTag = tagFromUrl;
        renderTag(root, activeTag);
      } else {
        activeTag = null;
        renderIndex(root);
      }
    }).catch(function (err) {
      console.error('[tags-render]', err);
      root.innerHTML = '<p class="posts-page__empty">Не удалось загрузить теги.</p>';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();