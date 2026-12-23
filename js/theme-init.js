/* =====================================================
   Инициализация темы до загрузки CSS (без FOUC).
   Подключать синхронно в <head>, ДО <link rel="stylesheet">.
   Значения VALID / DEFAULT / SWITCHER_OFF должны совпадать
   с window.ALPHA (js/alpha-config.js).
   ===================================================== */
(function () {
  var VALID = ['matrix', 'dracula', 'nord', 'gruvbox', 'mono'];
  var DEFAULT = 'dracula';
  var SWITCHER_OFF = false;
  var theme = DEFAULT;

  if (!SWITCHER_OFF) {
    try {
      var saved = localStorage.getItem('alpha-theme');
      if (saved && VALID.indexOf(saved) !== -1) theme = saved;
    } catch (e) {}
  }

  document.documentElement.setAttribute('data-theme', theme);
})();