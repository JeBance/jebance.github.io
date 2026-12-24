/* =====================================================
   about.html: скиллы и соцсети из window.ALPHA,
   сайдбар (Рекомендуем, Теги) из AlphaPosts,
   футер-recent.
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

  /* ---------- скиллы ---------- */
  function renderSkills() {
    const box = document.getElementById('aboutSkills');
    if (!box || !window.ALPHA) return;
    const skills = window.ALPHA.skills || [];
    box.innerHTML = '';
    skills.forEach(function (s) {
      box.appendChild(el('div', { class: 'skill-cell' }, [
        el('div', { class: 'skill-cell__header' }, [
          el('span', { text: s.name }),
          el('span', { text: (s.percent || 0) + '%' })
        ]),
        el('div', { class: 'skill-bar' }, [
          el('div', { class: 'skill-bar-fill', style: 'width:' + (s.percent || 0) + '%' })
        ])
      ]));
    });
  }

  /* ---------- соцсети ---------- */
  function renderSocial() {
    const box = document.getElementById('aboutSocial');
    if (!box || !window.ALPHA) return;
    const socials = window.ALPHA.social || [];
    box.innerHTML = '';
    const ul = el('ul', { class: 'social__list list-reset' });
    socials.forEach(function (s) {
      ul.appendChild(el('li', { class: 'social__item' }, [
        el('a', {
          class: 'social__link',
          href: s.link,
          target: '_blank',
          rel: 'noopener',
          'aria-label': s.name,
          html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i>'
        })
      ]));
    });
    box.appendChild(ul);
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

  function renderRecommended(posts) {
    const box = document.getElementById('recommendedList');
    if (!box) return;
    box.innerHTML = '';
    shuffle(posts).slice(0, 4).forEach(function (p) {
      box.appendChild(buildMiniPost(p));
    });
  }

  /* ---------- сайдбар: теги ---------- */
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
        href: 'tags.html?tag=' + encodeURIComponent(t),
        html: t.toUpperCase() + ' <span>' + map[t] + '</span>'
      }));
    });
  }

  /* ---------- футер: recent ---------- */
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

  /* ---------- init ---------- */
  function init() {
    renderSkills();
    renderSocial();

    if (!window.AlphaPosts) return;

    window.AlphaPosts.loadPosts()
      .then(function (posts) {
        renderRecommended(posts);
        renderTags(posts);
        renderFooterRecent(posts);
      })
      .catch(function (err) {
        console.error('[about-render]', err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();