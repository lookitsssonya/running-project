# Структура проекта

```text
runwise/
├── client/                                                  # Frontend (React + TypeScript)
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── src/
│       ├── index.tsx
│       ├── App.tsx                                          # Роутинг
│       ├── api/
│       │   └── api.ts                                       # Axios instance + интерфейсы
│       ├── components/
│       │   ├── Icon.tsx
│       │   └── Layout.tsx
│       ├── hooks/
│       │   └── AuthContext.tsx                              # Глобальное состояние аутентификации
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── RunLogPage.tsx
│       │   ├── PredictPage.tsx
│       │   └── ProfilePage.tsx
│       └── styles/
│           ├── variables.css
│           ├── base.css
│           ├── components.css
│           └── animations.css
│
├── ml-service/                                              # ML Service (Python + FastAPI)
│   ├── app.py                                               # API-эндпоинты
│   ├── model.py                                             # Логика обучения и инференса
│   ├── train.py                                             # Скрипт обучения из CSV
│   ├── generate_synthetic.py                                # Генерация синтетических данных
│   ├── plot_metrics.py                                      # Визуализация метрик
│   ├── test_model.py                                        # Pytest-тесты
│   ├── requirements.txt
│   ├── Dockerfile
│   └── models/
│       └── pace_model.pkl                                   # Обученная ML-модель
│
├── src/main/java/com/runwise/                               # Backend (Spring Boot)
│   ├── RunwiseApplication.java                              # Точка входа
│   ├── config/                                              # Конфигурация
│   │   ├── SecurityConfig.java                              # Spring Security + CORS
│   │   ├── JwtService.java                                  # Генерация/валидация JWT
│   │   ├── JwtAuthenticationFilter.java                     # Фильтр проверки токенов
│   │   ├── TokenEncryptor.java                              # AES/GCM шифрование
│   │   └── TokenCryptoConverter.java                        # JPA-конвертер для токенов
│   ├── controller/                                          # Слой контроллеров (REST API)
│   │   ├── AuthController.java
│   │   ├── WorkoutController.java
│   │   ├── PredictionController.java
│   │   └── PolarController.java
│   ├── dto/                                                 # Data Transfer Objects (Records)
│   │   ├── AuthResponse.java
│   │   ├── LoginRequest.java
│   │   ├── RegisterRequest.java
│   │   ├── UserDto.java
│   │   ├── WorkoutDto.java
│   │   ├── CreateWorkoutRequest.java
│   │   ├── PredictPaceRequest.java
│   │   └── PredictPaceResponse.java
│   ├── entity/                                              # JPA-сущности
│   │   ├── User.java
│   │   ├── Workout.java
│   │   └── PolarToken.java
│   ├── exception/
│   │   └── GlobalExceptionHandler.java
│   ├── integration/                                         # Клиенты для внешних API
│   │   ├── MlPredictorClient.java                           # WebClient для FastAPI
│   │   └── polar/
│   │       ├── PolarClient.java
│   │       └── PolarExercise.java
│   ├── mapper/
│   │   └── WorkoutMapper.java
│   ├── repository/                                          # Слой доступа к данным
│   │   ├── UserRepository.java
│   │   ├── WorkoutRepository.java
│   │   └── PolarTokenRepository.java
│   └── service/                                             # Слой бизнес-логики
│       ├── AuthService.java
│       ├── WorkoutService.java
│       ├── PredictionService.java
│       └── PolarSyncService.java
│
├── src/main/resources/
│   ├── application.yml                                      # Конфигурация Spring Boot
│   └── db/migration/                                        # Flyway миграции
│       ├── V1__init.sql
│       └── V2__polar_tokens.sql
│
├── docker-compose.yml                                       # Оркестрация
├── pom.xml                                                  # Maven зависимости
├── nginx.conf                                               # Конфигурация Nginx для Frontend
└── README.md
```