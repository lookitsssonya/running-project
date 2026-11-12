# Спецификация интерфейсов

## Принципы

1. Зависимости направлены сверху вниз - вышележащий слой зависит от интерфейса нижележащего, но не наоборот.
2. Каждый слой общается с нижележащим через интерфейс (Spring Data JPA, WebClient), что обеспечивает слабую связанность и тестируемость.
3. Каждый интерфейс имеет одну зону ответственности.

## Control → Service (Бизнес-логика)

Интерфейсы сервисов реализуются слоем бизнес-логики. Контроллеры вызывают их для выполнения операций.

### AuthService
Интерфейс для аутентификации и управления профилем пользователя.

```java
public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserDto updateProfile(UUID userId, UpdateProfileRequest req);
}
```

### WorkoutService
Интерфейс для управления тренировками.

```java
public interface WorkoutService {
    List<WorkoutDto> getUserWorkouts(UUID userId);
    WorkoutDto getWorkout(UUID workoutId, UUID userId);
    WorkoutDto createWorkout(CreateWorkoutRequest request, UUID userId);
    void deleteWorkout(UUID workoutId, UUID userId);
}
```

### PredictionService
Интерфейс для ML-прогнозирования.

```java
public interface PredictionService {
    PredictPaceResponse predictPace(PredictPaceRequest request, UUID userId);
    boolean isMlServiceHealthy();
}
```

### PolarSyncService
Интерфейс для синхронизации с Polar.

```java
public interface PolarSyncService {
    SyncResult syncWorkouts(UUID userId, int count);
    record SyncResult(int imported, int skipped, int totalFetched) {}
}
```

## Service → Repository (Доступ к данным)

Интерфейсы репозиториев реализуются слоем доступа к данным (Spring Data JPA).

### UserRepository
Интерфейс для доступа к данным пользователей.

```java
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
```

### WorkoutRepository
Интерфейс для доступа к данным тренировок.

```java
public interface WorkoutRepository extends JpaRepository<Workout, UUID> {
    List<Workout> findByUserIdOrderByWorkoutDateDesc(UUID userId);
    Optional<Workout> findByUserIdAndExternalId(UUID userId, String externalId);
    long countByUserId(UUID userId);
}
```

### PolarTokenRepository
Интерфейс для доступа к токенам Polar.

```java
public interface PolarTokenRepository extends JpaRepository<PolarToken, UUID> {
    Optional<PolarToken> findByUserId(UUID userId);
    void deleteByUserId(UUID userId);
}
```

## Service → Integration Client (Внешние системы)

Интерфейсы для взаимодействия с внешними сервисами (реализуются через WebClient).

### MlPredictorClient
Интерфейс для связи с ML-сервисом (FastAPI).

```java
public interface MlPredictorClient {
    PredictPaceResponse predictPace(PredictPaceRequest request);
    boolean isHealthy();
}
```

### PolarClient
Интерфейс для связи с Polar API.

```java
public interface PolarClient {
    void registerUser(String accessToken, String memberId);
    List<PolarExercise> getExercises(String accessToken);
}
```