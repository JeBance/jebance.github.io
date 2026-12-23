/* =====================================================
   posts.html: список всех постов, фильтр по тегам,
   пагинация, поиск, recommended, stats, footer-recent.
   Использует window.AlphaPosts (js/posts.js).
   ===================================================== */
(function () {
  'use strict';

  const PER_PAGE = (window.ALPHA && window.ALPHA.postsPerPage) || 6;
  const SINCE_YEAR = 2026;

  let allPosts = [];
  let allTags = [];
  let activeTag = 'all';
  let visibleCount = PER_PAGE;
  let searchQuery = '';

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

  function postUrl(post) {
    return 'post.html?slug=' + encodeURIComponent(post.slug);
  }

  function tagLink(tag) {
    return el('a', {
      class: 'post-tag',
      href: 'posts.html?tag=' + encodeURIComponent(tag),
      text: tag.toUpperCase()
    });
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

    const tags = el('div', { class: 'post-list__tags' }, (post.tags || []).map(tagLink));

    const content = el('div', { class: 'post-list__content' }, [meta, title, excerpt, tags]);

    return el('article', {
      class: 'post-list__item animate',
      dataset: { tags: (post.tags || []).join(',') }
    }, [imageLink, content]);
  }

  /* ---------- фильтры ---------- */
  function renderFilters() {
    const box = document.getElementById('postsFilters');
    if (!box) return;
    box.innerHTML = '';

    const allBtn = el('button', {
      type: 'button',
      class: 'filter-tab filter-control' + (activeTag === 'all' ? ' is-active' : ''),
      text: 'Все'
    });
    allBtn.dataset.filter = 'all';
    box.appendChild(allBtn);

    allTags.forEach(function (t) {
      const btn = el('button', {
        type: 'button',
        class: 'filter-tab filter-control' + (activeTag === t ? ' is-active' : ''),
        text: t.toUpperCase()
      });
      btn.dataset.filter = t;
      box.appendChild(btn);
    });

    box.querySelectorAll('.filter-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTag = btn.dataset.filter;
        visibleCount = PER_PAGE;
        renderFilters();
        renderList();
      });
    });
  }

  /* ---------- список ---------- */
  function getFiltered() {
    let list = allPosts;

    if (activeTag !== 'all') {
      list = list.filter(function (p) {
        return (p.tags || []).indexOf(activeTag) !== -1;
      });
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(function (p) {
        const hay = [
          p.title || '',
          p.excerpt || '',
          (p.tags || []).join(' ')
        ].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }

    return list;
  }

  function renderList() {
    const list = document.getElementById('postsList');
    const empty = document.getElementById('postsEmpty');
    const moreWrap = document.getElementById('postsLoadMore');
    if (!list) return;

    const filtered = getFiltered();
    const slice = filtered.slice(0, visibleCount);

    list.innerHTML = '';
    slice.forEach(function (p) { list.appendChild(buildPostItem(p)); });

    if (empty) empty.classList.toggle('is-hidden', filtered.length !== 0);
    if (moreWrap) moreWrap.classList.toggle('is-hidden', visibleCount >= filtered.length);
  }

  /* ---------- поиск ---------- */
  function initSearch() {
    const input = document.getElementById('postsSearchInput');
    const results = document.getElementById('postsSearchResults');
    if (!input || !results) return;

    let timer = null;

    function renderResults() {
      const q = input.value.trim().toLowerCase();
      searchQuery = q;

      if (!q) {
        results.innerHTML = '';
        visibleCount = PER_PAGE;
        renderList();
        return;
      }

      const matched = allPosts.filter(function (p) {
        const hay = [
          p.title || '',
          p.excerpt || '',
          (p.tags || []).join(' ')
        ].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice(0, 8);

      results.innerHTML = '';

      if (!matched.length) {
        results.appendChild(el('li', {
          class: 'search-results-list__item search-results-list__item--empty',
          text: 'Ничего не найдено'
        }));
      } else {
        matched.forEach(function (p) {
          results.appendChild(el('li', { class: 'search-results-list__item' }, [
            el('a', {
              class: 'search-results-list__link',
              href: postUrl(p),
              text: p.title
            })
          ]));
        });
      }

      // обновляем основной список по запросу
      visibleCount = PER_PAGE;
      renderList();
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(renderResults, 150);
    });
  }

  /* ---------- recommended (4 случайных) ---------- */
  function renderRecommended() {
    const box = document.getElementById('recommendedList');
    if (!box) return;
    box.innerHTML = '';

    shuffle(allPosts).slice(0, 4).forEach(function (p) {
      const url = postUrl(p);
      const cover = p.cover || {};
      const firstTag = (p.tags && p.tags[0]) ? p.tags[0].toUpperCase() : '';

      box.appendChild(el('div', { class: 'post-mini' }, [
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
      ]));
    });
  }

  /* ---------- stats (3 строки) ---------- */
  function renderStats() {
    const box = document.getElementById('statsList');
    if (!box) return;
    box.innerHTML = '';

    const rows = [
      ['Total posts:', String(allPosts.length)],
      ['Tags used:', String(allTags.length)],
      ['Since:', String(SINCE_YEAR)]
    ];

    rows.forEach(function (r) {
      box.appendChild(el('div', { class: 'stats-item' }, [
        el('span', { class: 'stats-label', text: r[0] }),
        el('span', { class: 'stats-value', text: r[1] })
      ]));
    });
  }

  /* ---------- footer recent ---------- */
  function renderFooterRecent() {
    const box = document.getElementById('footerRecentPosts');
    if (!box) return;
    box.innerHTML = '';
    allPosts.slice(0, 3).forEach(function (p) {
      box.appendChild(el('li', { class: 'footer-recent__item' }, [
        el('h3', { class: 'footer-recent__title' }, [
          el('a', { class: 'footer-recent__link', href: postUrl(p), text: p.title })
        ])
      ]));
    });
  }

  /* ---------- init ---------- */
  function init() {
    if (!window.AlphaPosts) return;

    const params = new URLSearchParams(window.location.search);
    const tagFromUrl = (params.get('tag') || '').toLowerCase();
    if (tagFromUrl) activeTag = tagFromUrl;

    Promise.all([
      window.AlphaPosts.loadPosts(),
      window.AlphaPosts.getAllTags()
    ]).then(function (res) {
      allPosts = res[0];
      allTags = res[1];

      if (activeTag !== 'all' && allTags.indexOf(activeTag) === -1) activeTag = 'all';

      renderFilters();
      renderList();
      renderRecommended();
      renderStats();
      renderFooterRecent();
      initSearch();

      const btn = document.getElementById('loadMoreBtn');
      if (btn) {
        btn.addEventListener('click', function () {
          visibleCount += PER_PAGE;
          renderList();
        });
      }
    }).catch(function (err) {
      console.error('[posts-list-render]', err);
      const list = document.getElementById('postsList');
      if (list) list.innerHTML = '<p class="posts-page__empty">Не удалось загрузить посты.</p>';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();