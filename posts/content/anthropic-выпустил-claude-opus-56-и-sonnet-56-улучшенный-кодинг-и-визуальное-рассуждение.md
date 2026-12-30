## Суть

- Дата релиза: 21 декабря 2026
- Модели: Claude Opus 5.6 и Claude Sonnet 5.6
- Контекстное окно: без изменений относительно 5.5
- Цены: Sonnet — $2/$10 за 1M токенов (input/output), Opus — $4/$20
- Доступность: AWS Bedrock, Claude Platform, API
- Sonnet 5.6 теперь доступен на бесплатном плане Claude

## Технические детали

Обе модели демонстрируют значительный рост в бенчмарках по кодингу, анализу данных и визуальному рассуждению. Sonnet 5.6 позиционируется как оптимальный баланс скорости и интеллекта для повседневных задач разработки, агентных сценариев и enterprise-нагрузок.

Opus 5.6 нацелен на сложные профессиональные задачи — архитектуру систем, глубокий анализ кода и дизайн.

```bash
# Пример вызова через API (Python)
import anthropic

client = anthropic.Anthropic()

message = client.messages.create(
    model="claude-sonnet-5-6",  # или "claude-opus-5-6"
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Объясни этот код"}
    ]
)

print(message.content[0].text)
```

## Что это значит для вас

Если вы используете Claude для кодинга, code review или агентных задач — обновление стоит рассмотреть. Sonnet 5.6 теперь доступен на бесплатном плане, что делает его привлекательным для экспериментов и небольших проектов.

Для production-нагрузок с высокими требованиями к качеству кода и анализа Opus 5.6 предлагает заметный рост возможностей при сохранении прежней цены.

Миграция с 5.5 на 5.6 не требует изменений в коде — API совместим, контекстное окно и лимиты output токенов не изменились.

## Источники

- [Introducing Claude Opus 5.6 and Claude Sonnet 5.6 — Anthropic](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)
- [Claude Sonnet 5.6 and Opus 5.6 on AWS — AWS](https://aws.amazon.com/about-aws/whats-new/2026/12/claude-sonnet-opus-5-6-aws/)
- [Claude 5.6 Sonnet and Opus — Simon Willison](https://simonwillison.net/2026/Dec/21/claude-5-6/)