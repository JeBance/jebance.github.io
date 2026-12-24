/* =====================================================
   contact.html:
   - email и соцсети из window.ALPHA (под формой)
   - заглушка для формы (alert при отправке)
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

  /* ---------- контакты: email + соцсети ---------- */
  function renderDetails() {
    const box = document.getElementById('contactDetails');
    if (!box || !window.ALPHA) return;
    const cfg = window.ALPHA;
    box.innerHTML = '';

    const rows = [];

    if (cfg.email) {
      rows.push(el('div', { class: 'contact__detail-row' }, [
        el('span', { class: 'contact__detail-label', text: 'email:' }),
        el('a', { class: 'contact__detail-value', href: 'mailto:' + cfg.email, text: cfg.email })
      ]));
    }

    const socials = cfg.social || [];
    if (socials.length) {
      const ul = el('ul', { class: 'contact__social-list list-reset' });
      socials.forEach(function (s) {
        ul.appendChild(el('li', { class: 'contact__social-item' }, [
          el('a', {
            class: 'contact__social-link',
            href: s.link,
            target: '_blank',
            rel: 'noopener',
            'aria-label': s.name,
            html: '<i class="' + (s.icon || 'fa-solid fa-link') + '"></i> ' + (s.name || '')
          })
        ]));
      });
      rows.push(el('div', { class: 'contact__detail-row' }, [
        el('span', { class: 'contact__detail-label', text: 'соцсети:' }),
        ul
      ]));
    }

    rows.forEach(function (r) { box.appendChild(r); });
  }

  /* ---------- заглушка формы ---------- */
  function initFormStub() {
    const form = document.querySelector('.contact__terminal form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('Форма пока не подключена. Напишите на ' + ((window.ALPHA && window.ALPHA.email) || 'email'));
    });
  }

  function init() {
    renderDetails();
    initFormStub();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();