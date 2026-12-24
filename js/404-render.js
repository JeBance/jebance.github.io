/* =====================================================
   404.html: только футер-recent (3 последних поста).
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

  function init() {
    const box = document.getElementById('footerRecentPosts');
    if (!box || !window.AlphaPosts) return;

    window.AlphaPosts.loadPosts()
      .then(function (posts) {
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
      })
      .catch(function (err) {
        console.error('[404-render]', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();