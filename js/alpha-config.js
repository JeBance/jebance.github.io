/* =====================================================
   Конфигурация сайта ALPHA.
   Подключается в <head> всех страниц:
   <script src="js/alpha-config.js"></script>
   ===================================================== */
window.ALPHA = {
  // Author
  author: "jebance",
  hostname: "jebance.github.io",
  email: "oleg.prudkov@gmail.com",
  careerStart: "2005-09-01",
  projectsCompleted: 8,
  authorStatus: "available",

  // Theme
  defaultTheme: "dracula",
  switcherOff: false,
  themes: ["matrix", "dracula", "nord", "gruvbox", "mono"],

  // Site
  siteName: "jebance.github.io",

  // Posts Page
  postsPerPage: 6,
  searchJsonUrl: "search.json",

  // Social
  social: [
    {"name":"github","icon":"fa-brands fa-github","link":"https://github.com/JeBance"},
    {"name":"telegram","icon":"fa-brands fa-telegram","link":"https://t.me/JeBance/"},
    {"name":"vk","icon":"fa-brands fa-vk","link":"https://vk.com/oleg.prudkov"},
    {"name":"website","icon":"fa-solid fa-link","link":"https://jebance.github.io"}
  ],

  // About
  aboutDescription: "Я не усложняю. Если задачу можно решить одним сервисом — я не буду строить три. Мои продукты не требуют DevOps-команды, дорогого хостинга и постоянного присмотра: они ставятся, работают и не мешают. Мне важно, чтобы код можно было прочитать через год, перенести на другой сервер за вечер и не бояться, что он развалится.<br><br><strong>Принципы</strong><br>· Простота важнее «правильности» на бумаге<br>· Минимум зависимостей — минимум поводов для поломок<br>· Код должен читаться через год без автора<br>· Автономность: продукт живёт сам, а не за счёт обслуживания<br><br><strong>Что делаю</strong><br>· Небольшие веб-продукты и утилиты<br>· Микросервисы под конкретную задачу<br>· Мобильные приложения<br>· Прототипы и эксперименты — быстро, чтобы проверить идею",
  aboutShort: "Разработчик-минималист. Делаю автономные цифровые инструменты — небольшие веб-продукты, микросервисы и мобильные приложения.",
  aboutRole: "Web Developer",
  avatar: "+----------+\n|  o    o  |\n|   ____   |\n|  (    )  |\n+----++----+\n    ||\n[JeBance]\n>_ code · coffee · repeat\n",
  skills: [
    {"name":"Python","percent":75},
    {"name":"JS","percent":88},
    {"name":"PHP","percent":97},
    {"name":"Linux","percent":97}
  ]
};