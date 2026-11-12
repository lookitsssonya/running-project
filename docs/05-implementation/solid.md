# Принципы SOLID

Принципы SOLID - это пять основных принципов объектно-ориентированного программирования, которые помогают создавать поддерживаемый, расширяемый и тестируемый код. В проекте Runwise эти принципы применялись как на бэкенде (Java/Spring Boot), так и на фронтенде (React/TypeScript).

## S - Single Responsibility Principle (Принцип единственной ответственности)

**Суть:** каждый класс или модуль должен иметь только одну причину для изменения, то есть отвечать за одну задачу.

**Применение в проекте:**

### Backend
1. **`JwtService`** - отвечает **только** за генерацию и валидацию JWT-токенов. Он не занимается проверкой паролей и не работает с базой данных.
2. **`TokenEncryptor`** - отвечает **только** за шифрование и дешифрование токенов (AES/GCM). Он не знает, откуда берутся токены и куда сохраняются.
3. **`WorkoutMapper`** - отвечает **только** за преобразование сущности `Workout` в `WorkoutDto` (и наоборот). Он не содержит бизнес-логики.
4. **`PolarClient`** - отвечает **только** за HTTP-взаимодействие с внешним Polar API. Он не сохраняет данные в БД.
5. **`PolarSyncService`** - отвечает **только** за координацию процесса синхронизации (получение данных от `PolarClient`, сохранение через `WorkoutRepository`).

**Пример нарушения (антипаттерн "God Object"):**
Если бы мы написали один класс `UserService`, который и аутентифицирует, и отправляет email, и генерирует JWT, и шифрует токены - это было бы нарушением SRP. В нашем проекте каждый из этих шагов вынесен в отдельный класс.

## O - Open/Closed Principle (Принцип открытости/закрытости)

**Суть:** программные сущности должны быть открыты для расширения, но закрыты для модификации.

**Применение в проекте:**

1. **Backend:** добавление нового эндпоинта (например, для экспорта тренировок в CSV) не требует изменения существующих контроллеров (`AuthController`, `WorkoutController`). Мы просто создаём новый `ExportController` и новый сервис.
2. **ML Service:** класс `Pipeline` из `scikit-learn` позволяет заменить модель `RandomForestRegressor` на `GradientBoostingRegressor`, не меняя код препроцессинга (`ColumnTransformer`). Мы расширяем функциональность, не модифицируя существующий код.
3. **Frontend:** добавление новой страницы (например, `SettingsPage`) не требует изменения `App.tsx` (кроме добавления одного `<Route>`). Компоненты страниц независимы друг от друга.

**Пример:**
```java
// Плохо: если мы захотим добавить новый тип тренировки, придется менять метод
public String getWorkoutDescription(String type) {
    if (type.equals("easy")) return "Легкая";
    else if (type.equals("tempo")) return "Темповая";
    // ...
}

// Хорошо: используем enum или Map, который можно расширять
public enum WorkoutType {
    EASY("Легкая"), TEMPO("Темповая"), LONG("Длительная");
    private final String description;
    // ...
}
```

## L - Liskov Substitution Principle (Принцип подстановки Барбары Лисков)

**Суть:** объекты подклассов должны быть заменяемы объектами суперкласса без нарушения работы программы.

**Применение в проекте:**

В проекте используются абстракции (интерфейсы Spring Data JPA, классы-компоненты), и все реализации следуют их контракту.

**Пример:**
```java
@Component
public class MlPredictorClient {
    public PredictPaceResponse predictPace(PredictPaceRequest request) {
        // Реализация через WebClient
    }
    public boolean isHealthy() { ... }
}
```

Если в будущем мы захотим добавить `MockMlPredictorClient` (для тестов) или `GrpcMlPredictorClient`, они должны корректно реализовывать методы `predictPace` и `isHealthy` и возвращать предсказуемые результаты. `PredictionService` не должен «ломаться» при подстановке другой реализации.

## I - Interface Segregation Principle (Принцип разделения интерфейсов)

**Суть:** клиенты не должны зависеть от интерфейсов, которые они не используют. Лучше много маленьких интерфейсов, чем один большой.

**Применение в проекте:**

1. **Backend:** вместо одного «толстого» интерфейса `Repository` используются узкоспециализированные интерфейсы Spring Data JPA (генерируются фреймворком):
* `UserRepository` - только для работы с пользователями.
* `WorkoutRepository` - только для работы с тренировками.
* `PolarTokenRepository` - только для работы с токенами.
2. **DTO:** каждый эндпоинт использует свой DTO. Например, `PredictPaceRequest` содержит только те поля, которые нужны ML-сервису, и не включает лишние данные (например, userId).

**Пример:**
```java
// Плохо: один большой интерфейс
public interface DataRepository {
    User findUserById(UUID id);
    Workout findWorkoutById(UUID id);
    PolarToken findTokenByUserId(UUID id);
    // ... еще 20 методов
}

// Хорошо: разделение по сущностям
public interface UserRepository extends JpaRepository<User, UUID> { ... }
public interface WorkoutRepository extends JpaRepository<Workout, UUID> { ... }
public interface PolarTokenRepository extends JpaRepository<PolarToken, UUID> { ... }
```

## D - Dependency Inversion Principle (Принцип инверсии зависимостей)

**Суть:** модули верхнего уровня не должны зависеть от модулей нижнего уровня. Оба должны зависеть от абстракций. Абстракции не должны зависеть от деталей. Детали должны зависеть от абстракций.

**Применение в проекте:**

1. **Backend:** `PredictionService` (верхний уровень) зависит от абстракции `MlPredictorClient` (компонент Spring), а не от конкретной реализации `WebClient` внутри. Это позволяет легко подменить ML-сервис на заглушку в тестах.
2. **Backend:** `AuthService` зависит от интерфейса `PasswordEncoder` (Spring Security), а не от `BCryptPasswordEncoder`. Это позволяет заменить алгоритм хеширования без изменения кода сервиса.
3. **Frontend:** компоненты страниц (DashboardPage) зависят от хука useAuth (абстракция), а не от конкретной реализации AuthContext. Это упрощает тестирование (можно подставить mock-контекст).

**Пример:**
```java
// Плохо: зависимость от конкретной реализации
public class PredictionService {
    private final MlPredictorClientImpl mlClient = new MlPredictorClientImpl();
}

// Хорошо: зависимость от абстракции (компонента Spring)
@Service
@RequiredArgsConstructor
public class PredictionService {
    private final MlPredictorClient mlPredictorClient; // абстракция
    // ...
}
```