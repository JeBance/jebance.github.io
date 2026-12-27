/* =====================================================
   CMS: логин (admin.html) + создание/редактирование
   постов и проектов через GitHub Contents API.
   repo захардкожен — jebance.github.io.
   ===================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'alpha-cms';
  const BRANCH = 'gh-pages';
  const REPO = 'jebance.github.io';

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

  function getAuth() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function setAuth(auth) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(auth)); } catch (e) {}
  }

  function clearAuth() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  function b64(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  function slugify(str) {
    return String(str)
      .toLowerCase()
      .replace(/[^a-z0-9а-яё\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function readingTime(md) {
    const words = (md || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  /* ---------- GitHub API ---------- */
  function api(auth, method, path, body) {
    return fetch('https://api.github.com' + path, {
      method: method,
      headers: {
        'Authorization': 'Bearer ' + auth.token,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ': ' + t); });
      }
      return r.json();
    });
  }

  function getFile(auth, path) {
    return api(auth, 'GET', '/repos/' + auth.owner + '/' + auth.repo + '/contents/' + encodeURIComponent(path) + '?ref=' + BRANCH)
      .then(function (data) {
        return { sha: data.sha, content: decodeURIComponent(escape(atob(data.content.replace(/\n/g, '')))) };
      })
      .catch(function () { return null; });
  }

  function putFile(auth, path, content, message, attempt) {
    attempt = attempt || 1;
    return getFile(auth, path).then(function (existing) {
      const body = {
        message: message || ('update ' + path),
        content: b64(content),
        branch: BRANCH
      };
      if (existing && existing.sha) body.sha = existing.sha;
      return api(auth, 'PUT', '/repos/' + auth.owner + '/' + auth.repo + '/contents/' + encodeURIComponent(path), body)
        .catch(function (err) {
          if (attempt < 3 && /409/.test(err.message)) {
            return new Promise(function (r) { setTimeout(r, 400 * attempt); })
              .then(function () { return putFile(auth, path, content, message, attempt + 1); });
          }
          throw err;
        });
    });
  }

  function putJson(auth, path, obj, message) {
    return putFile(auth, path, JSON.stringify(obj, null, 2), message || ('update ' + path));
  }

  function putFileRaw(auth, path, base64data, message, attempt) {
    attempt = attempt || 1;
    return getFile(auth, path).then(function (existing) {
      const body = { message: message || ('update ' + path), content: base64data, branch: BRANCH };
      if (existing && existing.sha) body.sha = existing.sha;
      return api(auth, 'PUT', '/repos/' + auth.owner + '/' + auth.repo + '/contents/' + encodeURIComponent(path), body)
        .catch(function (err) {
          if (attempt < 3 && /409/.test(err.message)) {
            return new Promise(function (r) { setTimeout(r, 400 * attempt); })
              .then(function () { return putFileRaw(auth, path, base64data, message, attempt + 1); });
          }
          throw err;
        });
    });
  }

  /* ---------- cover field с превью ---------- */
  function buildCoverField(existing) {
    const currentCover = existing && existing.cover ? existing.cover.src : '';
    const preview = el('img', {
      class: 'cms-cover-preview',
      src: currentCover || '',
      alt: '',
      style: currentCover ? 'display:block;' : 'display:none;'
    });

    const input = el('input', {
      class: 'form__input',
      id: 'cms-cover',
      type: 'file',
      accept: 'image/*'
    });

    input.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result;
        preview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    });

    const wrap = el('div', { class: 'form__group' }, [
      el('label', { class: 'form__label', for: 'cms-cover', text: 'cover (картинка)' }),
      preview,
      input
    ]);

    return wrap;
  }

  /* ---------- предпросмотр ---------- */
  function openPreview(form, type, existing) {
    const slugVal = form.querySelector('#cms-slug').value.trim() || slugify(form.querySelector('#cms-title').value);
    const md = form.querySelector('#cms-content').value;
    const coverInput = form.querySelector('#cms-cover');
    const coverFile = coverInput && coverInput.files[0];

    const coverSrc = coverFile
      ? URL.createObjectURL(coverFile)
      : (existing && existing.cover ? existing.cover.src : '');

    const tagsEl = form.querySelector('#cms-tags');
    const labelsEl = form.querySelector('#cms-labels');

    const data = {
      type: type,
      title: form.querySelector('#cms-title').value.trim(),
      slug: slugVal,
      date: form.querySelector('#cms-date').value.trim(),
      excerpt: form.querySelector('#cms-excerpt').value.trim(),
      author: form.querySelector('#cms-author').value.trim() || (window.ALPHA && window.ALPHA.author) || '',
      readingTime: readingTime(md),
      cover: { src: coverSrc, alt: form.querySelector('#cms-title').value.trim() },
      content: md,
      tags: tagsEl ? tagsEl.value.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean) : [],
      labels: labelsEl ? labelsEl.value.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean) : []
    };

    try { localStorage.setItem('alpha-preview', JSON.stringify(data)); } catch (e) {}
    window.open('preview.html', '_blank');
  }

  /* =====================================================
     LOGIN (admin.html)
     ===================================================== */
  function initLogin() {
    const form = document.getElementById('cmsLoginForm');
    if (!form) return;

    const errBox = document.getElementById('cmsLoginError');
    const auth = getAuth();

    if (auth && auth.token) {
      form.innerHTML = '';
      form.appendChild(el('p', { text: 'Вы уже вошли как ' + (auth.login || auth.owner || '') + '.' }));
      form.appendChild(el('div', { class: 'form__group form__group--submit' }, [
        el('a', { class: 'button button--primary', href: 'cms.html', text: 'Перейти в CMS' })
      ]));
      form.appendChild(el('div', { class: 'form__group' }, [
        el('button', {
          class: 'button button--secondary',
          type: 'button',
          text: 'Выйти',
          onclick: function () { clearAuth(); location.reload(); }
        })
      ]));
      return;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errBox.style.display = 'none';

      const owner = form.owner.value.trim();
      const token = form.token.value.trim();

      if (!owner || !token) {
        errBox.textContent = 'Заполните все поля.';
        errBox.style.display = 'block';
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Проверка…';

      const auth = { owner: owner, repo: REPO, token: token, login: owner };

      api(auth, 'GET', '/repos/' + owner + '/' + REPO)
        .then(function () {
          return api(auth, 'GET', '/user').then(function (user) {
            auth.login = user.login || owner;
            setAuth(auth);
            location.href = 'cms.html';
          });
        })
        .catch(function (err) {
          errBox.textContent = 'Ошибка: ' + err.message;
          errBox.style.display = 'block';
          btn.disabled = false;
          btn.textContent = 'Войти';
        });
    });
  }

  /* =====================================================
     CMS (cms.html)
     ===================================================== */
  function initCms() {
    const root = document.getElementById('cmsRoot');
    if (!root) return;

    const auth = getAuth();
    if (!auth || !auth.token) {
      location.href = 'admin.html';
      return;
    }

    renderCms(root, auth);
  }

  function renderCms(root, auth) {
    root.innerHTML = '';

    const panel = el('div', { class: 'cms-panel' }, [
      el('div', { class: 'cms-header' }, [
        el('h1', { class: 'cms-title', text: 'CMS' }),
        el('div', { class: 'cms-user' }, [
          el('span', { text: auth.login || auth.owner }),
          el('button', {
            class: 'button button--secondary button--small',
            type: 'button',
            text: 'Выйти',
            onclick: function () { clearAuth(); location.href = 'admin.html'; }
          })
        ])
      ])
    ]);

    const tabs = el('div', { class: 'cms-tabs' });
    const content = el('div', { class: 'cms-content' });

    function showTab(name) {
      tabs.querySelectorAll('.cms-tab').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.tab === name);
      });
      content.innerHTML = '';
      if (name === 'post') renderPostForm(content, auth);
      if (name === 'project') renderProjectForm(content, auth);
      if (name === 'edit') renderEditList(content, auth);
    }

    [['post', 'Новый пост'], ['project', 'Новый проект'], ['edit', 'Редактировать']].forEach(function (t) {
      const b = el('button', {
        class: 'cms-tab' + (t[0] === 'post' ? ' is-active' : ''),
        type: 'button',
        text: t[1]
      });
      b.dataset.tab = t[0];
      b.addEventListener('click', function () { showTab(t[0]); });
      tabs.appendChild(b);
    });

    panel.appendChild(tabs);
    panel.appendChild(content);
    root.appendChild(panel);

    showTab('post');
  }

  /* ---------- форма поста ---------- */
  function renderPostForm(container, auth, existing) {
    container.innerHTML = '';
    const isEdit = !!existing;

    const form = el('form', { class: 'cms-form' });

    function field(label, id, type, value, placeholder) {
      return el('div', { class: 'form__group' }, [
        el('label', { class: 'form__label', for: id, text: label }),
        el('input', {
          class: 'form__input',
          id: id,
          type: type || 'text',
          value: value || '',
          placeholder: placeholder || ''
        })
      ]);
    }

    /* --- main --- */
    const title = field('title', 'cms-title', 'text', existing ? existing.title : '');
    const slug = field('slug', 'cms-slug', 'text', existing ? existing.slug : '', 'auto');
    const excerpt = field('excerpt', 'cms-excerpt', 'text', existing ? existing.excerpt : '');
    const contentArea = el('div', { class: 'form__group' }, [
      el('label', { class: 'form__label', for: 'cms-content', text: 'content (Markdown)' }),
      el('textarea', { class: 'form__input', id: 'cms-content', rows: '16', text: existing ? existing.content || '' : '' })
    ]);

    const main = el('div', { class: 'cms-main' }, [title, slug, excerpt, contentArea]);

    /* --- sidebar --- */
    const date = field('date', 'cms-date', 'text', existing ? existing.date : new Date().toISOString());
    const author = field('author', 'cms-author', 'text', existing ? existing.author : (auth.login || ''));
    const submit = el('button', {
      class: 'button button--primary',
      type: 'submit',
      text: isEdit ? 'Сохранить' : 'Опубликовать'
    });
    const previewBtn = el('button', {
      class: 'button button--secondary cms-preview-btn',
      type: 'button',
      text: 'Предпросмотр',
      onclick: function () { openPreview(form, 'post', existing); }
    });
    const cancel = el('a', {
      class: 'button button--secondary cms-cancel',
      href: 'cms.html',
      text: 'Отмена'
    });

    const publish = el('div', { class: 'cms-publish' }, [
      el('div', { class: 'cms-field-label', text: 'Публикация' }),
      date, author, submit, previewBtn, cancel
    ]);

    const tags = field('tags (через запятую)', 'cms-tags', 'text', existing ? (existing.tags || []).join(', ') : '');
    const cover = buildCoverField(existing);

    const sidebar = el('div', { class: 'cms-sidebar' }, [publish, tags, cover]);

    const layout = el('div', { class: 'cms-layout' }, [main, sidebar]);
    form.appendChild(layout);

    if (!isEdit) {
      const titleInput = form.querySelector('#cms-title');
      const slugInput = form.querySelector('#cms-slug');
      titleInput.addEventListener('input', function () {
        if (!slugInput.value || slugInput.dataset.auto !== '0') {
          slugInput.value = slugify(titleInput.value);
        }
      });
      slugInput.addEventListener('input', function () {
        slugInput.dataset.auto = '0';
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submit.disabled = true;
      submit.textContent = 'Публикация…';

      const slugVal = form.querySelector('#cms-slug').value.trim() || slugify(form.querySelector('#cms-title').value);
      const md = form.querySelector('#cms-content').value;
      const coverFile = form.querySelector('#cms-cover').files[0];
      const coverSrc = coverFile
        ? 'img/posts/' + slugVal + '.webp'
        : (existing && existing.cover ? existing.cover.src : 'img/posts/' + slugVal + '.webp');

      const post = {
        slug: slugVal,
        title: form.querySelector('#cms-title').value.trim(),
        date: form.querySelector('#cms-date').value.trim(),
        excerpt: form.querySelector('#cms-excerpt').value.trim(),
        tags: form.querySelector('#cms-tags').value.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean),
        author: form.querySelector('#cms-author').value.trim() || auth.login || '',
        readingTime: readingTime(md),
        type: 'article',
        cover: { src: coverSrc, alt: form.querySelector('#cms-title').value.trim() }
      };

      const mdPath = 'posts/content/' + slugVal + '.md';
      const coverPath = post.cover.src;
      const monthFile = 'posts/posts_' + post.date.slice(0, 7) + '.json';

      putFile(auth, mdPath, md, 'cms: create post ' + slugVal)
        .then(function () {
          if (!coverFile) return null;
          return fileToBase64(coverFile).then(function (b64data) {
            return putFileRaw(auth, coverPath, b64data, 'cms: cover ' + slugVal);
          });
        })
        .then(function () { return upsertPostJson(auth, monthFile, post); })
        .then(function () { return ensureIndex(auth, 'posts/index.json', monthFile); })
        .then(function () {
          submit.textContent = 'Опубликовано ✓';
          setTimeout(function () { location.reload(); }, 1500);
        })
        .catch(function (err) {
          alert('Ошибка: ' + err.message);
          submit.disabled = false;
          submit.textContent = isEdit ? 'Сохранить' : 'Опубликовать';
        });
    });

    container.appendChild(form);
  }

  /* ---------- форма проекта ---------- */
  function renderProjectForm(container, auth, existing) {
    container.innerHTML = '';
    const isEdit = !!existing;

    const form = el('form', { class: 'cms-form' });

    function field(label, id, type, value, placeholder) {
      return el('div', { class: 'form__group' }, [
        el('label', { class: 'form__label', for: id, text: label }),
        el('input', { class: 'form__input', id: id, type: type || 'text', value: value || '', placeholder: placeholder || '' })
      ]);
    }

    /* --- main --- */
    const title = field('title', 'cms-title', 'text', existing ? existing.title : '');
    const slug = field('slug', 'cms-slug', 'text', existing ? existing.slug : '', 'auto');
    const excerpt = field('excerpt', 'cms-excerpt', 'text', existing ? existing.excerpt : '');
    const contentArea = el('div', { class: 'form__group' }, [
      el('label', { class: 'form__label', for: 'cms-content', text: 'content (Markdown)' }),
      el('textarea', { class: 'form__input', id: 'cms-content', rows: '16', text: existing ? existing.content || '' : '' })
    ]);

    const main = el('div', { class: 'cms-main' }, [title, slug, excerpt, contentArea]);

    /* --- sidebar --- */
    const date = field('date', 'cms-date', 'text', existing ? existing.date : new Date().toISOString());
    const author = field('author', 'cms-author', 'text', existing ? existing.author : (auth.login || ''));
    const submit = el('button', { class: 'button button--primary', type: 'submit', text: isEdit ? 'Сохранить' : 'Опубликовать' });
    const previewBtn = el('button', {
      class: 'button button--secondary cms-preview-btn',
      type: 'button',
      text: 'Предпросмотр',
      onclick: function () { openPreview(form, 'project', existing); }
    });
    const cancel = el('a', { class: 'button button--secondary cms-cancel', href: 'cms.html', text: 'Отмена' });

    const publish = el('div', { class: 'cms-publish' }, [
      el('div', { class: 'cms-field-label', text: 'Публикация' }),
      date, author, submit, previewBtn, cancel
    ]);

    const labels = field('labels (через запятую)', 'cms-labels', 'text', existing ? (existing.labels || []).join(', ') : '');
    const repoUrl = field('links.repo', 'cms-repo', 'text', existing ? (existing.links && existing.links.repo) || '' : '');
    const demoUrl = field('links.demo', 'cms-demo', 'text', existing ? (existing.links && existing.links.demo) || '' : '');
    const websiteUrl = field('links.website', 'cms-website', 'text', existing ? (existing.links && existing.links.website) || '' : '');
    const cover = buildCoverField(existing);

    const sidebar = el('div', { class: 'cms-sidebar' }, [publish, labels, repoUrl, demoUrl, websiteUrl, cover]);

    const layout = el('div', { class: 'cms-layout' }, [main, sidebar]);
    form.appendChild(layout);

    if (!isEdit) {
      const titleInput = form.querySelector('#cms-title');
      const slugInput = form.querySelector('#cms-slug');
      titleInput.addEventListener('input', function () {
        if (!slugInput.value || slugInput.dataset.auto !== '0') {
          slugInput.value = slugify(titleInput.value);
        }
      });
      slugInput.addEventListener('input', function () { slugInput.dataset.auto = '0'; });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submit.disabled = true;
      submit.textContent = 'Публикация…';

      const slugVal = form.querySelector('#cms-slug').value.trim() || slugify(form.querySelector('#cms-title').value);
      const md = form.querySelector('#cms-content').value;
      const coverFile = form.querySelector('#cms-cover').files[0];
      const coverSrc = coverFile
        ? 'img/projects/' + slugVal + '.webp'
        : (existing && existing.cover ? existing.cover.src : 'img/projects/' + slugVal + '.webp');

      const project = {
        slug: slugVal,
        title: form.querySelector('#cms-title').value.trim(),
        date: form.querySelector('#cms-date').value.trim(),
        excerpt: form.querySelector('#cms-excerpt').value.trim(),
        labels: form.querySelector('#cms-labels').value.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean),
        author: form.querySelector('#cms-author').value.trim() || auth.login || '',
        type: 'project',
        cover: { src: coverSrc, alt: form.querySelector('#cms-title').value.trim() },
        links: {
          repo: form.querySelector('#cms-repo').value.trim() || null,
          demo: form.querySelector('#cms-demo').value.trim() || null,
          website: form.querySelector('#cms-website').value.trim() || null
        }
      };

      const mdPath = 'projects/content/' + slugVal + '.md';
      const coverPath = project.cover.src;
      const yearFile = 'projects/projects_' + project.date.slice(0, 4) + '.json';

      putFile(auth, mdPath, md, 'cms: create project ' + slugVal)
        .then(function () {
          if (!coverFile) return null;
          return fileToBase64(coverFile).then(function (b64data) {
            return putFileRaw(auth, coverPath, b64data, 'cms: cover ' + slugVal);
          });
        })
        .then(function () { return upsertProjectJson(auth, yearFile, project); })
        .then(function () { return ensureIndex(auth, 'projects/index.json', yearFile); })
        .then(function () {
          submit.textContent = 'Опубликовано ✓';
          setTimeout(function () { location.reload(); }, 1500);
        })
        .catch(function (err) {
          alert('Ошибка: ' + err.message);
          submit.disabled = false;
          submit.textContent = isEdit ? 'Сохранить' : 'Опубликовать';
        });
    });

    container.appendChild(form);
  }

  /* ---------- список для редактирования ---------- */
  function renderEditList(container, auth) {
    container.innerHTML = '';

    Promise.all([
      fetchJson('posts/index.json'),
      fetchJson('projects/index.json')
    ]).then(function (res) {
      const postsIndex = res[0] || { files: [] };
      const projectsIndex = res[1] || { files: [] };

      const postFiles = postsIndex.files || [];
      const projectFiles = projectsIndex.files || [];

      Promise.all([
        Promise.all(postFiles.map(fetchJson)),
        Promise.all(projectFiles.map(fetchJson))
      ]).then(function (all) {
        const posts = [].concat.apply([], all[0].map(function (f) { return f.posts || []; }));
        const projects = [].concat.apply([], all[1].map(function (f) { return f.projects || []; }));

        const section = el('div', { class: 'cms-edit' });

        section.appendChild(el('h2', { text: 'Посты' }));
        posts.forEach(function (p) {
          section.appendChild(el('div', { class: 'cms-edit-item' }, [
            el('span', { text: p.title }),
            el('button', {
              class: 'button button--secondary button--small',
              type: 'button',
              text: 'Редактировать',
              onclick: function () {
                fetch('posts/content/' + encodeURIComponent(p.slug) + '.md')
                  .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
                  .then(function (md) {
                    const item = Object.assign({}, p, { content: md });
                    container.innerHTML = '';
                    renderPostForm(container, auth, item);
                  })
                  .catch(function (err) { alert('Ошибка загрузки: ' + err.message); });
              }
            })
          ]));
        });

        section.appendChild(el('h2', { text: 'Проекты' }));
        projects.forEach(function (p) {
          section.appendChild(el('div', { class: 'cms-edit-item' }, [
            el('span', { text: p.title }),
            el('button', {
              class: 'button button--secondary button--small',
              type: 'button',
              text: 'Редактировать',
              onclick: function () {
                fetch('projects/content/' + encodeURIComponent(p.slug) + '.md')
                  .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
                  .then(function (md) {
                    const item = Object.assign({}, p, { content: md });
                    container.innerHTML = '';
                    renderProjectForm(container, auth, item);
                  })
                  .catch(function (err) { alert('Ошибка загрузки: ' + err.message); });
              }
            })
          ]));
        });

        container.appendChild(section);
      });
    }).catch(function (err) {
      container.appendChild(el('p', { class: 'posts-page__empty', text: 'Ошибка загрузки: ' + err.message }));
    });
  }

  /* ---------- JSON helpers ---------- */
  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; });
  }

  function upsertPostJson(auth, monthFile, post) {
    return getFile(auth, monthFile).then(function (existing) {
      let data = { version: 1, month: monthFile.replace(/^posts\/posts_|\.json$/g, ''), posts: [] };
      if (existing && existing.content) {
        try { data = JSON.parse(existing.content); } catch (e) {}
      }
      const idx = data.posts.findIndex(function (p) { return p.slug === post.slug; });
      const entry = {
        id: 'p_' + post.date.slice(0, 10) + '_' + post.slug,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        date: post.date,
        updated: null,
        author: post.author,
        readingTime: post.readingTime,
        tags: post.tags,
        cover: post.cover,
        type: post.type,
        video: null,
        contentUrl: 'posts/content/' + post.slug + '.md'
      };
      if (idx >= 0) data.posts[idx] = entry; else data.posts.push(entry);
      data.posts.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      return putJson(auth, monthFile, data, 'cms: update ' + monthFile);
    });
  }

  function upsertProjectJson(auth, yearFile, project) {
    return getFile(auth, yearFile).then(function (existing) {
      let data = { version: 1, year: yearFile.replace(/^projects\/projects_|\.json$/g, ''), projects: [] };
      if (existing && existing.content) {
        try { data = JSON.parse(existing.content); } catch (e) {}
      }
      const idx = data.projects.findIndex(function (p) { return p.slug === project.slug; });
      const entry = {
        id: 'pr_' + project.date.slice(0, 10) + '_' + project.slug,
        slug: project.slug,
        title: project.title,
        excerpt: project.excerpt,
        date: project.date,
        updated: null,
        author: project.author,
        labels: project.labels,
        cover: project.cover,
        type: project.type,
        links: project.links,
        contentUrl: 'projects/content/' + project.slug + '.md'
      };
      if (idx >= 0) data.projects[idx] = entry; else data.projects.push(entry);
      data.projects.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      return putJson(auth, yearFile, data, 'cms: update ' + yearFile);
    });
  }

  function ensureIndex(auth, indexFile, monthFile) {
    return getFile(auth, indexFile).then(function (existing) {
      let data = { version: 1, files: [] };
      if (existing && existing.content) {
        try { data = JSON.parse(existing.content); } catch (e) {}
      }
      if (data.files.indexOf(monthFile) === -1) data.files.push(monthFile);
      data.files.sort();
      return putJson(auth, indexFile, data, 'cms: update ' + indexFile);
    });
  }

  /* ---------- file helpers ---------- */
  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () { resolve(reader.result.split(',')[1]); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ---------- init ---------- */
  function init() {
    if (document.body.dataset.page === 'admin') initLogin();
    if (document.body.dataset.page === 'cms') initCms();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();