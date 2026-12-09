# BugTracker

Веб-приложение для учёта багов в программных проектах. Позволяет создавать проекты, добавлять участников, регистрировать баги, отслеживать их статусы и приоритеты, а также вести релизы.

## Тестовые данные 

Миграция `V2__seed.sql` создаёт тестовых пользователей. Пароль у всех: `password123`

| Логин | Почта | Роль в проекте «Интернет-магазин» | Роль в проекте «Мобильное приложение» |

| anna_lead   | anna@example.com | Тимлид      | Разработчик |
| oleg_tester | oleg@example.com | Тестировщик | Тестировщик |
| ivan_dev    | ivan@example.com | Разработчик | Тимлид |

В первом проекте 8 багов (для проверки пагинации по 6), во втором 2. Есть баги во всех четырёх статусах, один выпущенный релиз и три запланированных.

## Ссылка на сайт

https://team25.opp.artferchelovek.ru

## Технологии

- Frontend: Angular
- Backend: Spring Boot (Java 21)
- База данных: PostgreSQL
- Контейнеризация: Docker, Docker Compose
- Веб-сервер: Nginx
- Деплой: VPS, HTTPS через Let's Encrypt

## Запуск проекта

Скачать проект:

```bash
git clone [https://github.com/bunnyyrr/BugTracker.git](https://github.com/bunnyyrr/BugTracker.git)
cd BugTracker
```

Создать файл настроек и открыть его:

```bash
cp .env.example .env
```

Запустить:

```bash
docker compose up -d --build
```

Остановить:

```bash
docker compose down
```

## Запуск для разработки

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

## Деплой на сервер

Нужно склонировать репозиторий, создать `.env` (как в разделе «Запуск») и выполнить:

```bash
docker compose up -d --build
```

Снаружи открыт только порт 80, база данных недоступна из интернета.

Обновить после новых коммитов:

```bash
git pull
docker compose up -d --build
```
