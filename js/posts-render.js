/* =====================================================
   Рендер карточек постов в #postsGrid (главная)
   Использует window.AlphaPosts (js/posts.js)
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

  function tagLink(tag) {
    return el('a', {
      class: 'article__tag',
      href: 'tags.html?tag=' + encodeURIComponent(tag),
      text: tag.toUpperCase()
    });
  }

  function buildCard(post) {
    const postUrl = 'post.html?slug=' + encodeURIComponent(post.slug);
    const cover = post.cover || {};
    const imgSrc = cover.src || '';
    const imgAlt = cover.alt || post.title || '';

    const meta = el('div', { class: 'article__meta' }, [
      el('div', { class: 'article__tags' }, (post.tags || []).map(tagLink)),
      el('time', {
        class: 'article__date',
        datetime: post.date || '',
        text: window.AlphaPosts.formatDate(post.date)
      })
    ]);

    const headChildren = [];
    if (post.type === 'video') {
      headChildren.push(el('div', { class: 'video-icon', html:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<polygon points="40,30 70,50 40,70"></polygon></svg>'
      }));
    }
    headChildren.push(el('a', { class: 'article__image', href: postUrl }, [
      el('img', {
        class: 'lazy lazy--loaded',
        src: imgSrc,
        alt: imgAlt,
        loading: 'lazy'
      })
    ]));
    const head = el('div', { class: 'article__head' }, headChildren);

    const title = el('h2', { class: 'article__title' }, [
      el('a', { href: postUrl, text: post.title })
    ]);
    const excerpt = el('p', { class: 'article__excerpt', text: post.excerpt || '' });
    const info = el('div', { class: 'article__info', text:
      'By ' + (post.author || 'ALPHA') + ' · ' + (post.readingTime || 0) + ' min read'
    });
    const content = el('div', { class: 'article__content' }, [title, excerpt, info]);

    const inner = el('div', { class: 'article__inner' }, [meta, head, content]);
    const wrapper = el('div', {
      class: 'article col col-3 col-d-6 col-t-12',
      dataset: { slug: post.slug }
    }, [inner]);

    return wrapper;
  }

  function renderInto(container, posts) {
    container.innerHTML = '';
    posts.forEach(function (p) {
      container.appendChild(buildCard(p));
    });
  }

  function init() {
    const grid = document.getElementById('postsGrid');
    if (!grid || !window.AlphaPosts) return;

    window.AlphaPosts.getLatest(4)
      .then(function (posts) {
        if (!posts || !posts.length) {
          grid.innerHTML = '<p class="posts-page__empty">Постов пока нет.</p>';
          return;
        }
        renderInto(grid, posts);
      })
      .catch(function (err) {
        console.error('[posts-render]', err);
        grid.innerHTML = '<p class="posts-page__empty">Не удалось загрузить посты.</p>';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();