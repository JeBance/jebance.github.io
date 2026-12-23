/* =====================================================
   elements.html: Recommended (4 случайных поста),
   Explore Tags (из AlphaPosts.getAllTags()),
   футер-recent.
   Использует window.AlphaPosts (js/posts.js).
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

  function renderRecommended(posts) {
    const box = document.getElementById('recommendedList');
    if (!box) return;
    box.innerHTML = '';
    shuffle(posts).slice(0, 4).forEach(function (p) {
      box.appendChild(buildMiniPost(p));
    });
  }

  function renderTags(posts) {
    const box = document.getElementById('tagsCloud');
    if (!box) return;
    box.innerHTML = '';

    const map = {};
    posts.forEach(function (p) {
      (p.tags || []).forEach(function (t) {
        map[t] = (map[t] || 0) + 1;
      });
    });

    Object.keys(map).sort().forEach(function (t) {
      box.appendChild(el('a', {
        class: 'tag-cloud__link',
        href: 'posts.html?tag=' + encodeURIComponent(t),
        html: t.toUpperCase() + ' <span>' + map[t] + '</span>'
      }));
    });
  }

  function renderFooterRecent(posts) {
    const box = document.getElementById('footerRecentPosts');
    if (!box) return;
    box.innerHTML = '';
    posts.slice(0, 3).forEach(function (p) {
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

  function init() {
    if (!window.AlphaPosts) return;

    window.AlphaPosts.loadPosts()
      .then(function (posts) {
        renderRecommended(posts);
        renderTags(posts);
        renderFooterRecent(posts);
      })
      .catch(function (err) {
        console.error('[elements-render]', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();