# План тестирования

## Модульное тестирование (Unit-тесты)

### ML Service (Pytest)

Тесты ML-сервиса находятся в файле `test_model.py` и запускаются командой `pytest -v`.

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `test_train_model_success` | Успешное обучение модели на валидной выборке | Файл модели сохранён, MAE > 0, R² в диапазоне [0, 1] |
| `test_train_insufficient_data` | Попытка обучения на выборке < 10 записей | Исключение `ValueError` с сообщением "Not enough data" |
| `test_predict_success` | Корректное предсказание после обучения | Возвращается число (float) в диапазоне 180–900 сек/км |
| `test_health_endpoint` | Проверка эндпоинта `/health` | Статус 200 OK, JSON `{"status": "ok"}` |
| `test_train_endpoint_success` | Проверка эндпоинта `/train` (успешный) | Статус 200 OK, `{"success": true}` |
| `test_train_endpoint_too_few_samples` | Проверка эндпоинта `/train` (мало данных) | Статус 400 Bad Request |
| `test_predict_endpoint_no_model` | Проверка `/predict` без обученной модели (мок) | Статус 503 Service Unavailable |
| `test_predict_endpoint_success` | Проверка `/predict` (успешный, с моком) | Статус 200 OK, `predicted_pace_formatted` = "5:00" |

### AuthServiceTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `register_Success` | Регистрация с валидными данными | Возвращается `AuthResponse` с токеном |
| `register_EmailExists_ThrowsException` | Email уже занят | Исключение `RuntimeException` |
| `login_Success` | Вход с валидными данными | Возвращается `AuthResponse` с токеном |
| `login_WrongPassword_ThrowsException` | Неверный пароль | Исключение `RuntimeException` |

### WorkoutServiceTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `createWorkout_CalculatesPaceCorrectly` | Создание тренировки | Темп рассчитан корректно (360 сек/км при 10 км и 3600 сек) |
| `getWorkout_AccessDenied_ThrowsException` | Попытка получить чужую тренировку | Исключение "Access denied" |
| `getWorkout_NotFound_ThrowsException` | Тренировка не найдена | Исключение "Workout not found" |
| `createWorkout_UserNotFound_ThrowsException` | Пользователь не найден | Исключение "User not found" |
| `deleteWorkout_Success` | Удаление тренировки | Метод `delete` вызван |
| `deleteWorkout_AccessDenied_ThrowsException` | Попытка удалить чужую тренировку | Исключение "Access denied" |

### PolarSyncServiceTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `syncWorkouts_NoToken_ThrowsException` | Синхронизация без токена Polar | Исключение "Polar not connected" |
| `syncWorkouts_Success` | Успешная синхронизация | Импортирована 1 тренировка, вызван `save` |

### PredictionServiceTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `predictPace_WithHistory_CalculatesAverages` | Прогноз с историей тренировок | В ML-сервис переданы средние значения (темп = 300, пульс = 150) |

### JwtServiceTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `testGenerateAndValidateToken` | Генерация и валидация токена | Токен валиден, `userId` извлечён корректно |
| `testInvalidToken` | Валидация некорректного токена | Возвращается `false` |

### MlPredictorClientTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `isHealthy_WhenServiceDown_ReturnsFalse` | Проверка ML-сервиса, когда он недоступен | Возвращается `false` |
| `predictPace_WhenServiceDown_ThrowsRuntimeException` | Запрос прогноза при недоступном ML | Исключение "ML service unavailable" |

### PolarClientTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `getExercises_WithInvalidToken_ReturnsEmptyList` | Запрос тренировок с невалидным токеном | Возвращается пустой список |
| `registerUser_WithInvalidToken_DoesNotThrowException` | Регистрация пользователя с невалидным токеном | Исключение не выбрасывается |

### WorkoutMapperTest (Backend)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `toDto_ShouldMapAllFields` | Преобразование Entity в DTO | Все поля совпадают |

### Frontend (Jest + React Testing Library)

| Тест | Описание | Ожидаемый результат |
| :--- | :--- | :--- |
| `App.test.tsx` | Рендеринг приложения | Отображается страница входа ("Рады видеть вас снова") |
| `LoginPage.test.tsx` | Переключение между входом и регистрацией | Отображается форма "Регистрация" |
| `PredictPage.test.tsx` | Отображение прогноза после нажатия кнопки | Отображается темп "5:20" |
| `AuthContext.test.tsx` | Логин пользователя и обновление состояния | Состояние `isAuthenticated = true` |
| `Icon.test.tsx` | Рендеринг SVG-иконки | SVG-элемент присутствует |
| `api.test.ts` | Тестирование утилит форматирования | `formatPace(360)` = "6:00", `formatTime(1800)` = "30:00" |

Все тестовые файлы доступны в репозитории проекта:
- **ML Service:** `ml-service/test_model.py`
- **Backend:** `src/test/java/com/runwise/`
- **Frontend:** `client/src/**/*.test.tsx`