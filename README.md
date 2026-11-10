# Веб-приложение для анализа тренировок и ML-прогнозирования темпа (Runwise)

**Автор:** Журавлева Софья Витальевна     
**Группа:** ПИЖ-б-о-23-1    
**Траектория:** Web (Fullstack + ML)     
**Дата начала:** 01.09.2026     
**Дата сдачи:** 

---

## Описание проекта

Runwise — это веб-приложение для планирования и анализа беговых тренировок. Пользователи могут синхронизировать свои тренировки из Polar, просматривать детальную статистику, рассчитывать личные рекорды, а также получать персонализированный прогноз темпа на основе ML-модели. В проекте реализован полноценный клиент-серверный стек с микросервисной архитектурой.

---

## Траектория выполнения

- [ ] Мобильная разработка
- [ ] Десктоп
- [x] Веб-разработка (React + Spring Boot + FastAPI)
- [ ] Enterprise

---

## Технологический стек

| Компонент | Технология |
|-----------|------------|
| Бэкенд | Java 17, Spring Boot 3.2, PostgreSQL, JPA/Hibernate, Flyway |
| ML-сервис | Python 3.10, FastAPI, Scikit-learn, Pandas, Joblib |
| Веб-клиент | React 18, TypeScript, React Router, Axios, CSS (Mobile-first) |
| API | REST, JSON (Swagger/OpenAPI 3.0) |
| Безопасность | JWT, Spring Security, BCrypt, AES/GCM (шифрование токенов) |
| Интеграции | Polar Access Link API (OAuth2) |
| Сборка | Maven (сервер), pip (ML), npm (клиент) |
| Тестирование | JUnit 5, Mockito, Pytest, Jest, JaCoCo |
| Инструменты | Docker, Docker Compose, Git, Postman, IntelliJ IDEA, VS Code |

---

## Требования к окружению

| Требование | Версия |
|------------|--------|
| Docker Desktop | 4.0+ |
| Java JDK | 17+ |
| Node.js | 18+ |
| Python | 3.10+ |
| Git | 2.30+ |

---

## Установка и запуск

### Клонирование репозитория

```bash
git clone https://github.com/lookitsssonya/running-project.git
cd running-project
```

### Настройка окружения

Создайте файл `.env` в корне проекта (рядом с `docker-compose.yml`) и добавьте ключи для интеграции с Polar:

```env
POLAR_CLIENT_ID=
POLAR_CLIENT_SECRET=
JWT_SECRET=
ENCRYPTION_KEY=
```

### Запуск проекта (Docker)

Самый простой способ запустить всю систему (Frontend, Backend, ML, DB) — использовать Docker Compose:

```bash
docker-compose up -d --build
```

### Доступ к сервисам

После успешного запуска приложение доступно по адресам:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **ML Service Docs:** http://localhost:5000/docs
- **PostgreSQL:** localhost:5433

### API Endpoints

Базовый URL: http://localhost:8080/api

| Метод | Эндпоинт | Описание | Доступ |
|-------|----------|----------|--------|
| POST | /api/auth/register | Регистрация пользователя | PUBLIC |
| POST | /api/auth/login | Вход (получение JWT) | PUBLIC |
| GET | /api/auth/me | Получение профиля | USER |
| PUT | /api/auth/me | Обновление профиля | USER |
| GET | /api/auth/connect-polar-url | Получение URL для OAuth2 Polar | USER |
| POST | /api/polar/sync | Синхронизация с Polar | USER |
| GET | /api/workouts | Список тренировок | USER |
| GET | /api/workouts/{id} | Детали тренировки | USER |
| POST | /api/workouts | Создание тренировки вручную | USER |
| DELETE | /api/workouts/{id} | Удаление тренировки | USER |
| POST | /api/predictions/pace | ML-прогноз темпа | USER |
| GET | /api/predictions/health | Проверка статуса ML-сервиса | USER |

### Архитектура (C4 Model)

Система построена на основе микросервисной клиент-серверной архитектуры. Разделение на сервисы обусловлено различием технологических стеков (Java для бизнес-логики, Python для ML).

| Слой | Расположение | Ответственность |
|------|--------------|-----------------|
| Presentation (P) | React SPA (компоненты) | UI, отображение, ввод данных |
| Control (C) | React (хуки), Сервер (Controllers) | Управление состоянием, REST API |
| Mediator (M) | Сервер (Services), ML (FastAPI) | Бизнес-логика, транзакции, прогноз |
| Entity (E) | React (Types), Сервер (JPA-сущности) | Модели данных |
| Foundation (F) | React (Axios), Сервер (Repositories) | Доступ к данным, API клиенты |

Ключевые ADR (Architecture Decision Records):

| ADR | Решение |
|-----|---------|
| ADR-001 | Клиент-серверная микросервисная архитектура |
| ADR-002 | Выделение ML-сервиса в отдельный контейнер |
| ADR-003 | Использование JWT для аутентификации |
| ADR-004 | Шифрование OAuth2-токенов Polar (AES/GCM) |
| ADR-005 | Использование Random Forest для прогноза |

### Статистика разработки

Git метрики

| Метрика | Значение |
|---------|----------|
| Всего коммитов | 10 |
| Период разработки | 01.09.2026 –  |
| Покрытие тестами (JaCoCo) | 81% |
| Покрытие тестами (Jest) | ~41% |
| Покрытие тестами (Pytest) | 8 успешных тестов |

### 8. Авторы

Журавлева Софья — разработчик, документация
Группа ПИЖ-б-о-23-1, email: zhuravleva_sofi@mail.ru, GitHub: lookitsssonya

## Лицензия

MIT License
Этот проект распространяется под лицензией MIT. Подробности в файле [LICENSE](LICENSE).

## Полезные ссылки

- [Репозиторий проекта](https://github.com/lookitsssonya/running-project.git)
- [Swagger UI](http://localhost:8080/swagger-ui.html)