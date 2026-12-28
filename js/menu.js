/* =====================================================
   Общее меню: шапка, мобильное меню (overlay), футер.
   Рендерится в #siteHeader, #siteNavOverlay, #siteFooter.
   Активный пункт — по document.body.dataset.page.
   ===================================================== */
(function () {
  'use strict';

  const PAGE = document.body.dataset.page || '';

  const NAV = [
    { page: 'home',     label: 'Главная',  href: 'index.html' },
    { page: 'projects', label: 'Проекты',  href: 'projects.html' },
    { page: 'posts',    label: 'Записи',   href: 'posts.html' },
    { page: 'contact',  label: 'Админка',  href: 'admin.html' }
  ];

  const DROPDOWN = [
    { page: 'about',    label: 'О себе',    href: 'about.html' },
    { page: 'elements', label: 'Элементы', href: 'elements.html' },
    { page: 'tags',     label: 'Тэги',     href: 'tags.html' }
  ];

  const SOCIAL = (window.ALPHA && window.ALPHA.social) || [];

  const THEMES = [
    { id: 'matrix',  color: '#39ff14' },
    { id: 'dracula', color: '#bd93f9' },
    { id: 'nord',    color: '#88c0d0' },
    { id: 'gruvbox', color: '#fabd2f' },
    { id: 'mono',    color: '#aaaaaa' }
  ];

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

  function isActive(page) {
    return PAGE === page
      || (page === 'posts' && PAGE === 'post')
      || (page === 'projects' && PAGE === 'project')
      || (page === 'contact' && PAGE === 'admin');
  }

  /* ---------- шапка ---------- */
  function buildHeader() {
    const navItems = NAV.map(function (n) {
      const active = isActive(n.page);
      return el('li', { class: 'main-nav__item' + (active ? ' main-nav__item--active' : '') }, [
        el('a', { class: 'main-nav__link', href: n.href }, [
          el('span', { class: 'main-nav__checkbox', text: active ? '[ x ]' : '[ ]' }),
          el('span', { class: 'main-nav__label', text: n.label })
        ])
      ]);
    });

    const dropdownActive = DROPDOWN.some(function (n) { return isActive(n.page); });
    const dropdownItems = DROPDOWN.map(function (n) {
      const active = isActive(n.page);
      return el('a', { href: n.href, class: 'main-nav__link' + (active ? ' main-nav__link--active' : '') }, [
        el('span', { class: 'main-nav__checkbox', text: active ? '[ x ]' : '[ ]' }),
        el('span', { class: 'main-nav__label', text: n.label })
      ]);
    });

    const dropdown = el('li', { class: 'main-nav__item dropdown' }, [
      el('div', {
        class: 'main-nav__link dropdown-toggle',
        'aria-expanded': 'false',
        tabindex: '0'
      }, [
        el('span', { class: 'main-nav__checkbox', text: dropdownActive ? '[ x ]' : '[ ▼ ]' }),
        el('span', { class: 'main-nav__label', text: 'Страницы' })
      ]),
      el('div', { class: 'dropdown-menu' }, dropdownItems)
    ]);

    const themeDots = THEMES.map(function (t) {
      return el('button', {
        class: 'theme-dot',
        'data-theme': t.id,
        'aria-label': 'Theme: ' + t.id,
        'aria-pressed': 'false',
        title: t.id,
        style: '--dot-color: ' + t.color
      });
    });

    return el('header', { class: 'header' }, [
      el('div', { class: 'container-wide' }, [
        el('div', { class: 'header__inner' }, [
          el('div', { class: 'logo' }, [
            el('a', { class: 'logo__name', href: 'index.html', text: 'ALPHA' })
          ]),
          el('nav', { class: 'main-nav', 'aria-label': 'Main menu' }, [
            el('ul', { class: 'main-nav__list list-reset' }, navItems.concat([dropdown]))
          ]),
          el('div', { class: 'header__themes', role: 'group', 'aria-label': 'Choose color theme' }, themeDots),
          el('div', { class: 'hamburger' }, [el('div')])
        ])
      ])
    ]);
  }

  /* ---------- мобильное меню ---------- */
  function buildNavOverlay() {
    // Админка — в самом конце списка
    const allItems = NAV.filter(function (n) { return n.page !== 'contact'; })
      .concat(DROPDOWN)
      .concat(NAV.filter(function (n) { return n.page === 'contact'; }));

    const items = allItems.map(function (n, i) {
      const active = isActive(n.page);
      return el('li', { class: 'mobile-nav__item' + (active ? ' mobile-nav__item--active' : '') }, [
        el('a', { class: 'mobile-nav__link', href: n.href }, [
          el('span', { class: 'mobile-nav__number', text: String(i + 1).padStart(2, '0') + '.' }),
          el('span', { class: 'mobile-nav__checkbox', text: active ? '[ x ]' : '[ ]' }),
          el('span', { class: 'mobile-nav__label', text: n.label })
        ])
      ]);
    });

    const socials = SOCIAL.map(function (s) {
      return el('li', { class: 'social__item' }, [
        el('a', {
          class: 'social__link',
          href: s.link,
          target: '_blank',
          rel: 'noopener',
          'aria-label': s.name,
          html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i>'
        })
      ]);
    });

    return el('div', { class: 'nav-overlay', id: 'navOverlay' }, [
      el('div', { class: 'nav-overlay__inner' }, [
        el('button', { class: 'button button--secondary nav-close', html: 'close <span class="nav-close__hotkey">[ESC]</span>' }),
        el('nav', { class: 'mobile-nav', 'aria-label': 'Mobile menu' }, [
          el('div', { class: 'nav-section-title', text: 'Навигация' }),
          el('ul', { class: 'mobile-nav__list list-reset' }, items)
        ]),
        el('div', { class: 'nav-connect' }, [
          el('div', { class: 'nav-section-title', text: 'Connect' }),
          el('div', { class: 'social' }, [
            el('ul', { class: 'social__list list-reset' }, socials)
          ])
        ]),
        el('div', { class: 'nav-meta', text: 'ALPHA · 2026' })
      ])
    ]);
  }

  /* ---------- футер ---------- */
  function buildFooter() {
    const navLinks = [
      ['index.html', 'Главная'],
      ['projects.html', 'Проекты'],
      ['posts.html', 'Записи'],
      ['admin.html', 'Админка']
    ].map(function (l) {
      return el('a', { class: 'footer-nav__link', href: l[0], text: l[1] });
    });

    const pageLinks = DROPDOWN.map(function (n) {
      return el('a', { class: 'footer-nav__link', href: n.href, text: n.label });
    });

    const socials = SOCIAL.map(function (s) {
      return el('li', { class: 'social__item' }, [
        el('a', {
          class: 'social__link',
          href: s.link,
          target: '_blank',
          rel: 'noopener',
          'aria-label': s.name,
          html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i>'
        })
      ]);
    });

    return el('footer', { class: 'footer' }, [
      el('div', { class: 'footer__inner' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'grid grid-gap-7' }, [
            el('div', { class: 'footer__widget col-6 col-d-12' }, [
              el('div', { class: 'footer__info' }, [
                el('div', { class: 'footer__logo' }, [
                  el('a', { class: 'footer__logo__name', href: 'index.html', text: 'ALPHA' })
                ]),
                el('p', { class: 'footer__info__description', text: 'Простота как инженерное решение.' }),
                el('div', { class: 'social' }, [
                  el('ul', { class: 'social__list list-reset' }, socials)
                ])
              ])
            ]),
            el('div', { class: 'footer__widget col-2 col-d-4 col-t-12' }, [
              el('div', { class: 'footer-nav__left' }, [
                el('h3', { class: 'footer__title', text: 'Навигация' }),
                el('div', { class: 'footer-nav__list' }, navLinks)
              ])
            ]),
            el('div', { class: 'footer__widget col-2 col-d-4 col-t-12' }, [
              el('div', { class: 'footer-nav__right' }, [
                el('h3', { class: 'footer__title', text: 'Страницы' }),
                el('div', { class: 'footer-nav__list' }, pageLinks)
              ])
            ]),
            el('div', { class: 'footer__widget col-2 col-d-4 col-t-12' }, [
              el('div', { class: 'footer-recent' }, [
                el('h3', { class: 'footer__title', text: 'Recent Posts' }),
                el('ul', { class: 'footer-recent__list list-reset', id: 'footerRecentPosts' })
              ])
            ])
          ])
        ])
      ]),
      el('div', { class: 'copyright' }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'copyright__inner' }, [
            el('div', { class: 'copyright__content', html: '2026 &copy; <a href="https://jebance.github.io">ALPHA</a>. Crafted &amp; Designed by <a href="https://github.com/JeBance">Oleg Prudkov</a>.' }),
            el('div', { class: 'top', title: 'Top', html: '<i class="fa-solid fa-arrow-up"></i>' })
          ])
        ])
      ])
    ]);
  }

  /* ---------- recent posts в футере ---------- */
  function renderRecent(box, posts) {
    box.innerHTML = '';
    posts.forEach(function (p) {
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
  }

  function fillRecentPosts() {
    const box = document.getElementById('footerRecentPosts');
    if (!box) return;

    if (window.AlphaPosts) {
      window.AlphaPosts.loadPosts()
        .then(function (posts) { renderRecent(box, posts.slice(0, 3)); })
        .catch(function () {});
      return;
    }

    // fallback: читаем index.json + месячные файлы напрямую
    fetch('posts/index.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : { files: [] }; })
      .then(function (index) {
        return Promise.all((index.files || []).map(function (f) {
          return fetch(f, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { posts: [] }; });
        }));
      })
      .then(function (months) {
        const posts = [].concat.apply([], months.map(function (m) { return m.posts || []; }));
        posts.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
        renderRecent(box, posts.slice(0, 3));
      })
      .catch(function () {});
  }

  /* ---------- init ---------- */
  function init() {
    const headerBox = document.getElementById('siteHeader');
    const navBox = document.getElementById('siteNavOverlay');
    const footerBox = document.getElementById('siteFooter');

    if (headerBox) {
      headerBox.innerHTML = '';
      headerBox.appendChild(buildHeader());
    }
    if (navBox) {
      navBox.innerHTML = '';
      navBox.appendChild(buildNavOverlay());
    }
    if (footerBox) {
      footerBox.innerHTML = '';
      footerBox.appendChild(buildFooter());
    }

    // Активный theme-dot — по data-theme на <html>
    const theme = document.documentElement.getAttribute('data-theme');
    document.querySelectorAll('.theme-dot').forEach(function (d) {
      const active = d.dataset.theme === theme;
      d.classList.toggle('theme-dot--active', active);
      d.setAttribute('aria-pressed', String(active));
    });

    fillRecentPosts();
  }

  init();
})();