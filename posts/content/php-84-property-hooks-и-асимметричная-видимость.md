## Суть

- **Property Hooks** позволяют переопределять логику получения (get) и установки (set) значений свойств напрямую в теле класса, без необходимости создавать отдельные методы-геттеры и сеттеры.
- **Асимметричная видимость** (Asymmetric Visibility) дает возможность задать разные уровни доступа для чтения и записи свойства (например, сделать его публичным для чтения, но приватным для записи).

## Технические детали

Раньше для валидации или нормализации данных при записи требовалось создавать явные методы и приватные свойства:

```php
class User {
    private string $email;

    public function getEmail(): string {
        return $this->email;
    }

    public function setEmail(string $email): void {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Invalid email');
        }
        $this->email = strtolower(trim($email));
    }
}
```

В PHP 8.4 тот же результат достигается гораздо лаконичнее с помощью Property Hooks:

```php
class User {
    public string $email {
        get => $this->email;
        set {
            if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('Invalid email');
            }
            $this->email = strtolower(trim($value));
        }
    }
}
```

Также появилась асимметричная видимость. Теперь можно сделать свойство доступным для чтения всем, но изменяемым только внутри класса, без написания дополнительного кода:

```php
class Counter {
    public private(set) int $count = 0;

    public function increment(): void {
        $this->count++;
    }
}
```

## Что это значит для вас

- **Сокращение бойлерплейта**: Код становится чище и легче для восприятия, особенно в DTO, Value Objects и моделях данных.
- **Безопасность данных**: Валидация и нормализация теперь гарантированно выполняются при любом присваивании, так как перехватываются на уровне языка, а не зависят от дисциплины разработки.
- **Миграция**: Обновление рекомендуется после тестирования на staging-окружении. Большинство изменений обратно совместимы, но стоит проверить кастомные реализации магических методов `__get` и `__set`, так как Property Hooks имеют более высокий приоритет выполнения.

## Источники

- [Официальный анонс релиза PHP 8.4](https://www.php.net/releases/8.4/en.php)
- [RFC: Property Hooks](https://wiki.php.net/rfc/property-hooks)
- [RFC: Asymmetric Visibility](https://wiki.php.net/rfc/asymmetric-visibility)