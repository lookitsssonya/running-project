# Тестирование API

## Основные эндпоинты

| Метод | Эндпоинт | Описание | Доступ |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/login` | Вход в систему (получение JWT) | PUBLIC |
| POST | `/api/auth/register` | Регистрация | PUBLIC |
| GET | `/api/auth/me` | Получение профиля | USER |
| PUT | `/api/auth/me` | Обновление профиля (имя) | USER |
| GET | `/api/auth/connect-polar-url` | Получение URL для OAuth2 Polar | USER |
| POST | `/api/polar/sync` | Синхронизация тренировок с Polar | USER |
| GET | `/api/polar/health` | Проверка доступности Polar API | PUBLIC |
| GET | `/api/workouts` | Список тренировок пользователя | USER |
| GET | `/api/workouts/{id}` | Детали тренировки | USER |
| POST | `/api/workouts` | Создание тренировки вручную | USER |
| DELETE | `/api/workouts/{id}` | Удаление тренировки | USER |
| POST | `/api/predictions/pace` | ML-прогноз темпа | USER |
| GET | `/api/predictions/health` | Проверка статуса ML-сервиса | USER |

## Тестирование через Postman

Для тестирования API использовался инструмент **Postman**. Была создана коллекция запросов, покрывающая все сценарии (End-to-End):
1. Регистрация пользователя.
2. Вход и получение JWT.
3. Синхронизация тренировок с Polar.
4. Получение списка тренировок.
5. Запрос ML-прогноза.
6. Создание и удаление тренировки вручную.

В результате тестирования все эндпоинты показали корректную работу. Коллекция для тестирования представлена в файле [Postman коллекция](./postman-collection.json).

**Примеры успешных ответов:**
- `POST /api/auth/register` → `201 Created` + JWT.
- `GET /api/workouts` → `200 OK` + массив тренировок.
- `POST /api/predictions/pace` → `200 OK` + `{"predicted_pace_formatted": "5:24"}`.