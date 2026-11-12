# Runwise — Веб-приложение для анализа показателей спортивных тренировок с использованием методов машинного обучения

**Автор:** Журавлева Софья Витальевна  
**Группа:** ПИЖ-б-о-23-1  
**Траектория:** Web (Fullstack + ML)  
**Дата начала:** 01.09.2026  
**Дата сдачи:**

## Описание проекта

**Runwise** — это веб-приложение для планирования и анализа беговых тренировок. Пользователи могут синхронизировать свои тренировки из Polar, просматривать детальную статистику, рассчитывать личные рекорды, а также получать персонализированный прогноз темпа на основе ML-модели (Random Forest). В проекте реализован полноценный клиент-серверный стек с микросервисной архитектурой.

## Траектория выполнения

- [ ] Мобильная разработка
- [ ] Десктоп
- [x] **Веб-разработка** (React + Spring Boot + FastAPI)
- [ ] Enterprise

## Технологический стек

| Компонент | Технология |
| :--- | :--- |
| **Бэкенд** | Java 17, Spring Boot 3.2, PostgreSQL, JPA/Hibernate, Flyway |
| **ML-сервис** | Python 3.10, FastAPI, Scikit-learn, Pandas, Joblib |
| **Веб-клиент** | React 18, TypeScript, React Router, Axios, CSS (Mobile-first) |
| **API** | REST, JSON (Swagger/OpenAPI 3.0) |
| **Безопасность** | JWT, Spring Security, BCrypt, AES/GCM (шифрование токенов) |
| **Интеграции** | Polar Access Link API (OAuth2) |
| **Сборка** | Maven (сервер), pip (ML), npm (клиент) |
| **Тестирование** | JUnit 5, Mockito, Pytest, Jest, JaCoCo |
| **Инструменты** | Docker, Docker Compose, Git, Postman, IntelliJ IDEA, VS Code |

## Требования к окружению

| Требование | Версия |
| :--- | :--- |
| Docker Desktop | 4.0+ |
| Java JDK | 17+ |
| Node.js | 18+ |
| Python | 3.10+ |
| Git | 2.30+ |

## Установка и запуск

### 1. Клонирование репозитория

```bash
git clone https://github.com/lookitsssonya/running-project.git
cd running-project
```

### 2. Настройка окружения

Создайте файл `.env` в корне проекта (рядом с `docker-compose.yml`) и добавьте ключи для интеграции с Polar:

```env
POLAR_CLIENT_ID=
POLAR_CLIENT_SECRET=
JWT_SECRET=
ENCRYPTION_KEY=
```

### 3. Запуск проекта (Docker)

```bash
docker-compose up -d --build
```

### 4. Доступ к сервисам

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **ML Service Docs:** http://localhost:5000/docs
- **PostgreSQL:** `localhost:5433` (пользователь: `runwise`, пароль: `runwise_secret`)

## API Endpoints

Базовый URL: `http://localhost:8080/api`

| Метод | Эндпоинт | Описание | Доступ |
|---|---|---|---|
| POST | `/api/auth/register` | Регистрация пользователя | PUBLIC |
| POST | `/api/auth/login` | Вход (получение JWT) | PUBLIC |
| GET | `/api/auth/me` | Получение профиля | USER |
| PUT | `/api/auth/me` | Обновление профиля | USER |
| GET | `/api/auth/connect-polar-url` | Получение URL для OAuth2 Polar | USER |
| POST | `/api/polar/sync` | Синхронизация с Polar | USER |
| GET | `/api/workouts` | Список тренировок | USER |
| GET | `/api/workouts/{id}` | Детали тренировки | USER |
| POST | `/api/workouts` | Создание тренировки вручную | USER |
| DELETE | `/api/workouts/{id}` | Удаление тренировки | USER |
| POST | `/api/predictions/pace` | ML-прогноз темпа | USER |
| GET | `/api/predictions/health` | Проверка статуса ML-сервиса | USER |

- Полная документация API: [Swagger UI](http://localhost:8080/swagger-ui.html)
- Postman коллекция: [postman-collection.json](docs/08-api/postman-collection.json)

## Структура документации

Вся документация находится в папке [docs/](docs/):

| Папка | Артефакты |
| :--- | :--- |
| [00-project-charter](docs/00-project-charter) | [Паспорт проекта](docs/00-project-charter/project-charter.md)<br>[SWOT-анализ](docs/00-project-charter/swot-analysis.md)<br>[ROI-расчет](docs/00-project-charter/roi-calculation.md)<br>[Глоссарий](docs/00-project-charter/glossary.md) |
| [01-requirements](docs/01-requirements) | [Use Case диаграмма](docs/01-requirements/use-case-diagram.md)<br>[Спецификация прецедентов](docs/01-requirements/use-case-specifications.md)<br>[Domain Model](docs/01-requirements/domain-model.md)<br>[Трассировка требований](docs/01-requirements/requirements-tracing.md) |
| [02-architecture](docs/02-architecture) | [C4 Model](docs/02-architecture/c4-model.md)<br>[ADR](docs/02-architecture/adr.md)<br>[Спецификация интерфейсов](docs/02-architecture/interfaces.md) |
| [03-database](docs/03-database) | [ER-диаграмма](docs/03-database/er-diagram.md)<br>[DDL-скрипты (Flyway)](docs/03-database/ddl.sql) |
| [04-ml-pipeline](docs/04-ml-pipeline) | [Описание ML-пайплайна](docs/04-ml-pipeline/pipeline.md)<br>[Выбор признаков](docs/04-ml-pipeline/features.md)<br>[Метрики модели](docs/04-ml-pipeline/metrics.md) |
| [05-implementation](docs/05-implementation) | [Структура проекта](docs/05-implementation/code-structure.md)<br>[Применение паттернов](docs/05-implementation/design-patterns.md)<br>[Принципы SOLID](docs/05-implementation/solid.md) |
| [06-testing](docs/06-testing) | [Тест-планы](docs/06-testing/test-plan.md)<br>[Результаты тестирования](docs/06-testing/test-results.md) |
| [07-ui](docs/07-ui) | [Вайрфреймы](docs/07-ui/wireframes.md)<br>[Скриншоты](docs/07-ui/screenshots.md) |
| [08-api](docs/08-api) | [Эндпоинты](docs/08-api/api-test.md)<br>[Спецификация OpenAPI](docs/08-api/openapi.yaml)<br>[Postman коллекция](docs/08-api/postman-collection.json) |
| [09-deployment](docs/09-deployment) | [Руководство по развертыванию и администрированию](docs/09-deployment/README.md) |
| [10-guides](docs/10-guides) | [Техническое задание](docs/10-guides/technical-specification.md)<br>[Руководство пользователя](docs/10-guides/user-guide.md) |
| [11-final-report](docs/11-final-report) | [Пояснительная записка](docs/11-final-report/Пояснительная_записка.pdf)<br>[Презентация](docs/11-final-report/Презентация.pdf) |

## Архитектура

В основе проекта лежит **микросервисная клиент-серверная архитектура**. Выбор данного стиля обусловлен необходимостью разделения ответственности между компонентами и возможностью независимого масштабирования ML-модели, требующей специфического окружения (Python, Scikit-learn).

Для визуализации и документирования архитектуры используется **модель C4**, которая позволяет описать систему на разных уровнях детализации.

### Слои Backend (Spring Boot)

| Слой | Расположение | Ответственность |
| :--- | :--- | :--- |
| **Controller** | `com.runwise.controller` | Приём HTTP-запросов, валидация DTO, вызов сервисов |
| **Service** | `com.runwise.service` | Бизнес-логика, транзакции, координация репозиториев и клиентов |
| **Repository** | `com.runwise.repository` | Доступ к PostgreSQL через Spring Data JPA |
| **Entity** | `com.runwise.entity` | JPA-сущности (User, Workout, PolarToken) |
| **DTO** | `com.runwise.dto` | Data Transfer Objects (Java Records) |
| **Integration Client** | `com.runwise.integration` | Взаимодействие с внешними API (Polar, ML Service) |
| **Security** | `com.runwise.config` | JWT-фильтр, шифрование токенов (AES/GCM) |

### Слои Frontend (React)

| Слой | Расположение | Ответственность |
| :--- | :--- | :--- |
| **Pages / Components** | `src/pages`, `src/components` | Отображение UI, ввод данных |
| **Hooks / Context** | `src/hooks` | Управление состоянием (AuthContext) |
| **API Client** | `src/api/api.ts` | HTTP-запросы (Axios), интерсепторы JWT |
| **Utils** | `src/api/api.ts` | Форматирование данных (formatPace, formatTime) |

### Уровни C4 Model

*   **C1 (Контекст):** Пользователь, Runwise, Polar API.
*   **C2 (Контейнеры):** Frontend (React), Backend (Spring Boot), ML Service (FastAPI), Database (PostgreSQL).
*   **C3 (Компоненты Backend):** REST Controllers, Services, Repositories, Integration Clients, JWT Security Filter.

*Детальные диаграммы находятся в [docs/02-architecture/c4-model.md](docs/02-architecture/c4-model.md).*

## Ключевые ADR (Architecture Decision Records):

| ADR | Решение |
| :--- | :--- |
| ADR-001 | Клиент-серверная микросервисная архитектура |
| ADR-002 | Выделение ML-сервиса в отдельный контейнер |
| ADR-003 | Использование JWT для аутентификации |
| ADR-004 | Шифрование OAuth2-токенов Polar (AES/GCM) |
| ADR-005 | Использование Random Forest для прогноза |

## Статистика разработки

| Метрика | Значение |
|---|---|
| Всего коммитов | 12 |
| Период разработки | 01.09.2026 – 30.12.2026 |
| Покрытие тестами (JaCoCo) | 81% |
| Покрытие тестами (Jest) | ~41% |
| Покрытие тестами (Pytest) | 8 успешных тестов |

## Авторы

**Журавлева Софья Витальевна** — разработчик, документация  
Группа ПИЖ-б-о-23-1, email: zhuravleva_sofi@mail.ru, GitHub: [lookitsssonya](https://github.com/lookitsssonya)

## Лицензия

MIT License
Этот проект распространяется под лицензией MIT. Подробности в файле [LICENSE](LICENSE).

## Полезные ссылки

- [Репозиторий проекта](https://github.com/lookitsssonya/running-project)
- [Документация (docs/)](docs/)
- [Swagger UI](http://localhost:8080/swagger-ui.html)
- [Postman коллекция](docs/08-api/postman-collection.json)