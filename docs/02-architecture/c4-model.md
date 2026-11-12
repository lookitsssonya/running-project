# Архитектура системы (C4 Model)

Для проектирования архитектуры веб-приложения Runwise выбрана модель C4, которая позволяет описать систему на разных уровнях детализации. 

## Диаграмма контекста (C1)

На уровне контекста система Runwise представляет собой «черный ящик», взаимодействующий с двумя внешними сущностями:
*   **Пользователь (Бегун)** - использует веб-браузер для доступа к приложению.
*   **Polar Access Link API** - внешний сервис для получения данных о тренировках (OAuth2).

![C1 Context](./images/c1-context.png)

### PlantUML код

```plantuml
@startuml
!include <C4/C4_Context>

Person(user, "Бегун", "Пользователь, который хочет анализировать свои тренировки и получать прогнозы темпа.")
System(runwise, "Runwise", "Веб-приложение для анализа тренировок и ML-прогнозирования темпа.")
System_Ext(polar, "Polar Access Link API", "Внешний сервис для получения данных о тренировках.")

Rel(user, runwise, "Использует", "HTTPS")
Rel(runwise, polar, "Синхронизирует тренировки", "OAuth2 / REST")
@enduml
```

## Диаграмма контейнеров (C2)

Система декомпозируется на четыре независимых развертываемых единицы:
1.  **Frontend (React SPA):** Клиентское приложение, отображающее интерфейс.
2.  **Backend (Spring Boot):** REST API, бизнес-логика, безопасность (JWT), интеграция с Polar.
3.  **ML Service (FastAPI):** Изолированный сервис, загружающий ML-модель и выполняющий прогноз.
4.  **Database (PostgreSQL):** Хранение пользователей, тренировок и токенов.

![C2 Containers](./images/c2-containers.png)

### PlantUML код

```plantuml
@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Container.puml

Person(user, "Пользователь", "Бегун")

System_Boundary(c1, "Система Runwise") {
    Container(web, "Frontend", "React, TypeScript", "SPA для взаимодействия с пользователем")
    Container(api, "Backend API", "Spring Boot, Java 17", "Бизнес-логика, JWT, OAuth 2.0")
    Container(ml, "ML Service", "FastAPI, Python 3.11", "Прогнозирование темпа (Random Forest)")
    ContainerDb(db, "База данных", "PostgreSQL", "Хранит пользователей, тренировки и токены")
}

System_Ext(polar, "Polar API", "Внешний сервис тренировок")

Rel(user, web, "Открывает в браузере", "HTTPS")
Rel(web, api, "Отправляет запросы", "JSON / HTTP")
Rel(api, db, "Читает и записывает данные", "JDBC")
Rel(api, ml, "Отправляет параметры для прогноза", "JSON / HTTP")
Rel(api, polar, "Синхронизирует тренировки", "REST API")

@enduml
```

## Диаграмма компонентов (C3)

Для ключевого контейнера - **Backend** - построена диаграмма компонентов, отражающая слоистую архитектуру (Controller - Service - Repository).

Основные компоненты:
*   **REST Controllers:** принимают HTTP-запросы, валидируют DTO.
*   **Services:** содержат бизнес-логику (PredictionService агрегирует историю для ML, PolarSyncService управляет синхронизацией).
*   **Repositories:** инкапсулируют доступ к PostgreSQL через Spring Data JPA.
*   **Integration Clients:** MlPredictorClient (WebClient) для связи с ML, PolarClient для связи с Polar.
*   **JWT Security Filter:** компонент, перехватывающий запросы для проверки токенов.

![C3 Components](./images/c3-components.png)

### PlantUML код

```plantuml
@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Component.puml

Container(web, "Frontend", "React, TypeScript", "SPA")
Container(ml, "ML Service", "FastAPI, Python", "Сервис прогнозирования")
ContainerDb(db, "База данных", "PostgreSQL", "Хранение данных")
System_Ext(polar, "Polar API", "Внешний сервис тренировок")

Container_Boundary(backend, "Backend API (Spring Boot)") {
    Component(controllers, "REST Controllers", "Spring MVC", "Обработка HTTP-запросов (Auth, Workout, Predict)")
    Component(security, "JWT Security Filter", "Spring Security", "Проверка токенов и авторизация")
    Component(services, "Services", "Spring Service", "Бизнес-логика (AuthService, PredictionService, PolarSyncService)")
    Component(repositories, "Repositories", "Spring Data JPA", "Доступ к БД (UserRepository, WorkoutRepository)")
    Component(ml_client, "ML Predictor Client", "WebClient", "Интеграция с ML-сервисом")
    Component(polar_client, "Polar Client", "WebClient", "Интеграция с Polar API")
}

Rel(web, controllers, "Отправляет HTTP/JSON запросы")
Rel(controllers, security, "Проходит проверку")

Rel(controllers, services, "Вызывает методы")
Rel(services, repositories, "Запрашивает данные")
Rel(services, ml_client, "Вызывает прогноз")
Rel(services, polar_client, "Запускает синхронизацию")

Rel(repositories, db, "SQL-запросы (JPA)")
Rel(ml_client, ml, "POST /predict")
Rel(polar_client, polar, "REST API (OAuth2)")

@enduml
```

## Диаграмма развертывания (Deployment Diagram)

Диаграмма развертывания показывает физическое расположение компонентов системы на сервере и способы их взаимодействия. В проекте Runwise используется контейнеризация через Docker, поэтому каждый компонент изолирован в отдельном контейнере, а оркестрация осуществляется через Docker Compose.

### Описание узлов

1.  **Устройство пользователя (Браузер):** клиентское устройство, на котором открывается SPA-приложение.
2.  **Сервер приложения (Docker Host):**
    *   **`runwise-frontend`** (порт 3000): Nginx, раздающий статические файлы React.
    *   **`runwise-backend`** (порт 8080): Spring Boot приложение.
    *   **`runwise-ml`** (порт 5000): FastAPI приложение с ML-моделью.
    *   **`runwise-postgres`** (порт 5433): база данных PostgreSQL.
3.  **Внешняя система Polar API:** внешний сервис для получения тренировок.

### Связи

*   Браузер -> Frontend (HTTP, порт 3000).
*   Frontend -> Backend (HTTP/JSON, порт 8080).
*   Backend -> ML Service (HTTP/JSON, порт 5000).
*   Backend -> PostgreSQL (JDBC, порт 5432 внутри контейнера).
*   Backend -> Polar API (OAuth2/REST).

![Deployment Diagram](./images/deployment-diagram.png)

### PlantUML код

```plantuml
@startuml
skinparam node {
    BackgroundColor #F4F5F7
    BorderColor #4A90E2
}
skinparam database {
    BackgroundColor #F4F5F7
    BorderColor #4A90E2
}
skinparam cloud {
    BackgroundColor #FFE8D6
    BorderColor #FFA500
}

node "Устройство пользователя" {
    node "Браузер" as Browser
}

node "Docker Host (Сервер приложения)" {
    node "runwise-frontend" {
        artifact "React SPA (Nginx)" as Frontend
    }
    node "runwise-backend" {
        artifact "Spring Boot App (JAR)" as Backend
    }
    node "runwise-ml" {
        artifact "FastAPI App (Python)" as ML
    }
    database "runwise-postgres" {
        artifact "PostgreSQL 15" as DB
    }
}

cloud "Polar Access Link API" as Polar

Browser --> Frontend : HTTP :3000
Frontend --> Backend : HTTP/JSON :8080
Backend --> ML : HTTP/JSON :5000
Backend --> DB : JDBC :5432
Backend --> Polar : OAuth2 / REST

@enduml
```