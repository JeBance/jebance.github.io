## Суть

- Дата релиза: 25 декабря 2026
- Проект существует с 1999 года (27 лет разработки)
- Создатель: Ian Clarke
- Freenet — peer-to-peer сеть, где каждый узел вносит bandwidth, storage и processing power
- Более 180 приложений уже доступно в каталоге Atlas
- Написан на Rust (переписан с Java в 2019 году)

## Технические детали

Freenet работает как глобальное децентрализованное key-value хранилище, где ключи — это WebAssembly код (Contracts). Приложения запускаются напрямую в браузере через WebSocket соединение с локальной нодой.

```bash
# Установка Freenet node
# Скачать с официального сайта
curl -fsSL https://freenet.org/install.sh | sh

# Запуск ноды
freenet node start

# Доступ к приложениям через браузер
# http://localhost:8888
```

Приложения в сети:
- River — групповой чат
- Fora — форумы и имиджборды
- FreeChess — шахматы
- VoxRedux — совместный 3D voxel мир
- FreePlace — collaborative pixel canvas
- FreeHole — encrypted file transfer
- Freebird — микроблогинг
- clover-search — поиск

Важное изменение: анонимность

Оригинальный Freenet (теперь называется Hyphanet) фокусировался на анонимности. Новая версия (Freenet 1.0) не даёт явных гарантий анонимности.

Причины:
- Real-time приложения требуют низкой задержки
- Сильная анонимность снижает производительность
- Анонимность перенесена на уровень приложений

Как работает маршрутизация:
- Трафик идёт через цепочки пиров (как в Tor/I2P)
- Ни один узел не видит весь путь
- Но явных гарантий анонимности нет
- Разработчики приложений могут добавлять privacy-защиту сами

## Что это значит для вас

Если вы ищете децентрализованную платформу для приложений без серверов — Freenet 1.0 интересен:
- Не нужно платить за хостинг
- Масштабирование происходит автоматически (больше пользователей = больше ресурсов)
- Backwards compatibility гарантирована с версии 1.0

Если вам важна анонимность:
- Freenet 1.0 не подходит как анонимная сеть
- Рассмотрите Hyphanet (оригинальный Freenet на Java, версия 0.7.5)
- Или используйте Tor/I2P для анонимного browsing

Для разработчиков:
- Можно начинать строить приложения с уверенностью в стабильности API
- Документация: Quickstart, Tutorial, Manual на freenet.org
- Сообщество в River (децентрализованный чат на Freenet)

## Источники

- [Freenet 1.0 Official Announcement](https://freenet.org/about/news/freenet-1-0/)
- [The Register: Freenet 1.0 without flagship privacy guarantee](https://www.theregister.com/networks/2026/12/30/freenet-a-decentralized-web-alternative-goes-10-without-flagship-privacy-guarantee/5318588)
- [Gizmodo: Freenet Launches Version 1.0 After 27 Years](https://gizmodo.com/decentralized-web-alternative-freenet-launches-version-1-0-after-27-years-of-development-2000857339)