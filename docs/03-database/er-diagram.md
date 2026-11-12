# ER диаграмма

## Таблица сущностей и атрибутов

На основе Domain Model были выделены сущности и их атрибуты с указанием Java и SQL типов данных.

| Сущность | Атрибут | Тип данных (Java) | Тип данных (SQL) | Ограничения | Примечание |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User** | id | UUID | UUID | PRIMARY KEY | |
| | email | String | VARCHAR(255) | UNIQUE, NOT NULL | |
| | passwordHash | String | VARCHAR(255) | NOT NULL | Хеш пароля (BCrypt) |
| | name | String | VARCHAR(255) | | Имя пользователя |
| | age | Integer | INTEGER | | Возраст |
| | gender | String | VARCHAR(10) | | Пол |
| | heightCm | Float | REAL | | Рост в см |
| | weightKg | Float | REAL | | Вес в кг |
| | maxHeartrate | Integer | INTEGER | | Максимальный пульс |
| | restingHeartrate | Integer | INTEGER | | Пульс в покое |
| | createdAt | Instant | TIMESTAMPTZ | NOT NULL | Дата регистрации |
| | updatedAt | Instant | TIMESTAMPTZ | | Дата обновления |
| **Workout** | id | UUID | UUID | PRIMARY KEY | |
| | userId | UUID | UUID | NOT NULL, FOREIGN KEY → User(id) | |
| | externalId | String | VARCHAR(255) | | ID тренировки из Polar |
| | name | String | VARCHAR(255) | | Название тренировки |
| | distance | Integer | INTEGER | NOT NULL, DEFAULT 0 | Дистанция (метры) |
| | movingTime | Integer | INTEGER | NOT NULL, DEFAULT 0 | Время в движении (сек) |
| | averagePace | Integer | INTEGER | | Средний темп (сек/км) |
| | averageHeartrate | Float | REAL | | Средний пульс |
| | maxHeartrate | Float | REAL | | Максимальный пульс |
| | totalElevationGain | Float | REAL | DEFAULT 0 | Набор высоты (м) |
| | workoutDate | Instant | TIMESTAMPTZ | NOT NULL | Дата тренировки |
| | type | String | VARCHAR(50) | DEFAULT 'easy' | Тип тренировки |
| | source | String | VARCHAR(50) | DEFAULT 'manual' | Источник (polar / manual) |
| | createdAt | Instant | TIMESTAMPTZ | | Дата создания записи |
| **PolarToken** | id | UUID | UUID | PRIMARY KEY | |
| | userId | UUID | UUID | UNIQUE, FOREIGN KEY → User(id) | |
| | accessToken | String | TEXT | NOT NULL | Зашифрованный OAuth2-токен |
| | polarUserId | String | VARCHAR(255) | NOT NULL | ID пользователя в Polar |
| | createdAt | Instant | TIMESTAMPTZ | | Дата создания |

## ER-диаграмма

![ER-diagram](./images/er-diagram.png)

Логическая модель данных отражает сущности, их атрибуты и связи, полученные после анализа и нормализации.

1. **User и Workout:** один ко многим (1:N). Один пользователь может иметь много тренировок.   
2. **User и PolarToken:** один к одному (1:1). Один пользователь может иметь только один токен Polar.   
3. **Workout (externalId):** уникальный индекс по паре `(user_id, external_id)` предотвращает дублирование тренировок при повторной синхронизации.    

```plantuml
@startuml
!theme plain
title ER-диаграмма

entity "users" {
  * id : UUID <<PK>>
  --
  * email : VARCHAR(255) <<UK>>
  * password_hash : VARCHAR(255)
  name : VARCHAR(255)
  age : INTEGER
  gender : VARCHAR(10)
  height_cm : REAL
  weight_kg : REAL
  max_heartrate : INTEGER
  resting_heartrate : INTEGER
  created_at : TIMESTAMPTZ
  updated_at : TIMESTAMPTZ
}

entity "workouts" {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  external_id : VARCHAR(255)
  name : VARCHAR(255)
  * distance : INTEGER
  * moving_time : INTEGER
  average_pace : INTEGER
  average_heartrate : REAL
  max_heartrate : REAL
  total_elevation_gain : REAL
  * workout_date : TIMESTAMPTZ
  type : VARCHAR(50)
  source : VARCHAR(50)
  created_at : TIMESTAMPTZ
}

entity "polar_tokens" {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK,UK>>
  * access_token : TEXT
  * polar_user_id : VARCHAR(255)
  created_at : TIMESTAMPTZ
}

users ||--o{ workouts : "имеет"
users ||--o| polar_tokens : "имеет"
@enduml
```