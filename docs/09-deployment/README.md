# Развёртывание и администрирование

## Цель этапа

Обеспечение процесса развёртывания всех компонентов приложения (Frontend, Backend, ML Service, Database) в локальной среде разработки, а также описание процесса администрирования и устранения неполадок.

## Требования к окружению

| Компонент | Версия | Примечание |
| :--- | :--- | :--- |
| **Docker Desktop** | 4.0+ | **Рекомендуемый способ запуска** (все 4 сервиса в контейнерах) |
| Java | 17+ | Только для локальной разработки Backend без Docker |
| Node.js | 18+ | Только для локальной разработки Frontend без Docker |
| Python | 3.10+ | Только для локальной разработки ML-сервиса без Docker |
| PostgreSQL | 14+ | Только для локальной БД без Docker |
| Git | любая | Для клонирования репозитория |

---

## Способ 1: Запуск через Docker Compose (Рекомендуемый)

### 1. Установка Docker Desktop

- **Windows / macOS:** Скачайте установщик с [docker.com](https://www.docker.com/products/docker-desktop/) и установите.
- **Linux:** Установите Docker Engine и Docker Compose согласно [официальной инструкции](https://docs.docker.com/engine/install/).

Проверка:
```bash
docker --version
docker-compose --version
```

### 2. Клонирование репозитория

```bash
git clone https://github.com/lookitsssonya/running-project.git
cd running-project
```

### 3. Настройка окружения (.env)

Создайте файл .env в корне проекта (рядом с docker-compose.yml) и добавьте ключи для Polar API:

```env
POLAR_CLIENT_ID=
POLAR_CLIENT_SECRET=
JWT_SECRET=
ENCRYPTION_KEY=
```

### 4. Запуск проекта

```bash
docker-compose up -d --build
```

Это запустит 4 контейнера:
- runwise-frontend (порт 3000)
- runwise-backend (порт 8080)
- runwise-ml (порт 5000)
- runwise-postgres (порт 5433)

### 5. Проверка работоспособности

| Сервис | URL | Ожидаемый результат |
| :--- | :--- | :--- |
| Frontend | http://localhost:3000 | Страница входа Runwise |
| Backend API | http://localhost:8080/api/polar/health | JSON {"polar_available": true} |
| Swagger UI | http://localhost:8080/swagger-ui.html | Документация API |
| ML Service | http://localhost:5000/docs | Документация FastAPI |
| PostgreSQL | localhost:5433 (user: runwise, pass: runwise_secret) | Подключение через pgAdmin/DBeaver |

### 6. Остановка и очистка

```bash
# Остановка контейнеров
docker-compose down

# Остановка + удаление volume (база данных будет очищена)
docker-compose down -v
```

## Способ 2: Ручная установка (без Docker)

### 1. Установка Java 17

**Windows:**     
Скачайте установщик с [oracle.com](https://oracle.com/), запустите, проверьте:
```bash
java -version
```

**macOS:**
```bash
brew install openjdk@17
java -version
```

**Linux:**
```bash
sudo apt update
sudo apt install openjdk-17-jdk
java -version
```

### 2. Установка Maven

**Windows:**    
Скачайте с [maven.apache.org](https://maven.apache.org), распакуйте, добавьте `bin` в `PATH`.

**macOS:**
```bash
brew install maven
```

**Linux:**
```bash
sudo apt install maven
```

### 3. Установка Node.js (для Frontend)

Скачайте LTS-версию с [nodejs.org](https://nodejs.org).

### 4. Установка Python (для ML-сервиса)

Скачайте с [python.org](https://python.org) (версия 3.10+).

### 5. Установка PostgreSQL

**Windows:**    
Скачайте установщик с [postgresql.org](https://postgresql.org), запомните пароль.

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux:**
```bash
sudo apt install postgresql-15
sudo systemctl start postgresql
```

### 6. Создание базы данных

```bash
psql -U postgres
CREATE DATABASE runwise;
CREATE USER runwise WITH PASSWORD 'runwise_secret';
GRANT ALL PRIVILEGES ON DATABASE runwise TO runwise;
\q
```

### 7. Запуск ML-сервиса

```bash
cd ml-service
pip install -r requirements.txt
python generate_synthetic.py  # Генерация данных
python train.py data/workouts.csv  # Обучение модели
uvicorn app:app --host 0.0.0.0 --port 5000
```

### 8. Запуск Backend

```bash
mvn clean package
java -jar target/runwise-backend-1.0.0.jar
```

Или для разработки:

```bash
mvn spring-boot:run
```

### 9. Запуск Frontend

```bash
cd client
npm install
npm start
```

### Устранение неполадок

| Проблема | Решение |
|---|---|
| Port 8080 already in use | Остановите программу, использующую порт, или измените порт в `application.yml` |
| Port 3000 already in use | Остановите другой React-сервер или измените порт в `package.json` |
| Connection refused (БД) | Проверьте, запущен ли PostgreSQL: `pg_isready -U runwise` |
| Database runwise does not exist | Создайте БД: `CREATE DATABASE runwise;` |
| JWT token invalid | Проверьте `jwt.secret` в `application.yml` (длина ≥ 32 символа) |
| ML service unavailable | Проверьте, запущен ли ML-сервис на порту 5000: `curl http://localhost:5000/health` |
| Polar not connected | Пользователь не прошёл OAuth2-авторизацию Polar. Нажмите «Синхронизировать» и авторизуйтесь. |
| mvn: command not found | Maven не установлен или не добавлен в `PATH` |
| npm: command not found | Node.js не установлен или не добавлен в `PATH` |
| docker-compose: command not found | Docker Desktop не запущен или не установлен |

# Администрирование

## Просмотр логов

**Docker:**   
```bash
docker-compose logs -f backend
docker-compose logs -f ml-service
docker-compose logs -f frontend
```

**Без Docker:** логи выводятся в консоль при запуске `java -jar` или `mvn spring-boot:run`.

## Остановка приложения

- **Docker:** `docker-compose down`
- **Без Docker:** `Ctrl + C` в консоли.

## Резервное копирование базы данных

```bash
# Создание дампа
docker exec -t runwise-postgres pg_dump -U runwise runwise > backup_$(date +%Y%m%d).sql

# Восстановление из дампа
cat backup.sql | docker exec -i runwise-postgres psql -U runwise -d runwise
```

## Очистка базы данных (сброс)

```bash
# Удаление всех таблиц (пересоздание схемы)
docker exec -it runwise-postgres psql -U runwise -d runwise -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# При следующем запуске Flyway создаст таблицы заново
```

После выполнения всех шагов приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000).