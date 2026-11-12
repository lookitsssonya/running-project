# Применение паттернов

## Паттерн Repository

**Назначение:** абстрагирует доступ к данным, предоставляя коллекцие-подобный интерфейс для доступа к объектам в хранилище.

**Где применяется:** в слое доступа к данным (Backend) для работы с PostgreSQL.

**Зачем нужен:** скрывает детали работы с JPA. Сервисы работают с интерфейсом WorkoutRepository и не знают, идёт ли работа с реальной БД, кэшем или внешним API. Это позволяет легко заменять реализацию (например, перейти с JPA на JDBC) без изменения сервисов.

**Пример:**

```java
public interface WorkoutRepository extends JpaRepository<Workout, UUID> {
    List<Workout> findByUserIdOrderByWorkoutDateDesc(UUID userId);
    Optional<Workout> findByUserIdAndExternalId(UUID userId, String externalId);
    long countByUserId(UUID userId);
}
```

## Паттерн Builder

**Назначение:** разделяет конструирование сложного объекта от его представления, позволяя создавать разные представления с помощью одного и того же процесса.

**Где применяется:** для создания JPA-сущностей (User, Workout, PolarToken).

**Зачем нужен:** упрощает создание объектов с множеством параметров. Вместо длинных конструкторов с 5+ параметрами или сеттеров, которые можно забыть вызвать, Builder даёт читаемый код и гарантирует, что все обязательные поля заполнены.

**Пример:**

```java
Workout workout = Workout.builder()
        .user(user)
        .externalId(ex.getId())
        .name("Polar Run")
        .distance(distanceMeters)
        .movingTime((int) movingTimeSeconds)
        .averagePace(pace)
        .workoutDate(workoutDate)
        .type("easy")
        .source("polar")
        .build();
```

## Паттерн Dependency Injection

**Назначение:** инвертирует управление зависимостями — объекты не создают свои зависимости самостоятельно, а получают их извне.

**Где применяется:** во всех слоях Backend (Spring @Autowired, @RequiredArgsConstructor) и ML-сервиса (FastAPI Depends).

**Зачем нужен:** делает код тестируемым (можно подставить mock-объекты), снижает связанность, упрощает замену реализаций.

**Пример:**

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class PredictionService {

    private final MlPredictorClient mlPredictorClient;
    private final WorkoutRepository workoutRepository;

    public PredictPaceResponse predictPace(PredictPaceRequest request, UUID userId) {
        // ...
    }
}
```

## Паттерн Strategy (неявно)

**Назначение:** позволяет выбирать алгоритм во время выполнения.

**Где применяется:** в ML-пайплайне Pipeline из scikit-learn.

**Зачем нужен:** позволяет легко заменить модель RandomForestRegressor на GradientBoostingRegressor (или любую другую), не меняя код препроцессинга и инференса.

**Пример:**

```python
def build_pipeline():
    preprocessor = ColumnTransformer(...)
    model = RandomForestRegressor(...)
    return Pipeline([("preprocessor", preprocessor), ("model", model)])
```

## Паттерн Singleton

**Назначение:** гарантирует, что класс имеет только один экземпляр, и предоставляет к нему глобальную точку доступа.

**Где применяется:** в Backend компоненты Spring по умолчанию являются синглтонами (AuthService, TokenEncryptor, JwtService).

**Зачем нужен:** эти компоненты должны существовать в единственном экземпляре на всё приложение. Создание нескольких экземпляров приведёт к избыточному потреблению памяти и ошибкам.

**Пример:**

```java
@Service
public class TokenEncryptor {
    private final SecretKeySpec keySpec;
    private final SecureRandom secureRandom = new SecureRandom();
    // ...
}
```

## Паттерн DTO

**Назначение:** передача данных между клиентом и сервером.

**Где применяется:** во всех REST-контроллерах Backend.

**Зачем нужен:** отделяет внутреннее представление (JPA-сущности) от внешнего (JSON). В проекте используются Java Records, что делает код лаконичным и неизменяемым.

**Пример:**

```java
public record WorkoutDto(
        UUID id,
        String name,
        Integer distance,
        Integer movingTime,
        Integer averagePace,
        Float averageHeartrate,
        Float maxHeartrate,
        Float totalElevationGain,
        Instant workoutDate,
        String type,
        String source
) {}
```

## Паттерн Proxy

**Назначение:** перехват и модификация запросов/ответов.

**Где применяется:** во Frontend (React) через axios.interceptors.

**Зачем нужен:** автоматически подставляет JWT-токен в заголовок Authorization для каждого запроса и обрабатывает 401 Unauthorized (перенаправляет на страницу входа).

**Пример:**

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('runwise_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```