# Отчёт JaCoCo

## Настройка плагина

В файле `pom.xml` добавлен плагин JaCoCo:

```xml
<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <version>0.8.11</version>
    <configuration>
        <excludes>
            <exclude>com/runwise/config/**</exclude>
            <exclude>com/runwise/controller/**</exclude>
            <exclude>com/runwise/dto/**</exclude>
            <exclude>com/runwise/entity/**</exclude>
            <exclude>com/runwise/repository/**</exclude>
            <exclude>com/runwise/exception/**</exclude>
            <exclude>com/runwise/RunwiseApplication.class</exclude>
        </excludes>
    </configuration>
    <executions>
        <execution>
            <goals>
                <goal>prepare-agent</goal>
            </goals>
        </execution>
        <execution>
            <id>report</id>
            <phase>test</phase>
            <goals>
                <goal>report</goal>
            </goals>
        </execution>
    </executions>
</plugin>
```

## Исключения из отчета

Следующие пакеты исключены из отчёта, так как они не содержат бизнес-логики:

1. dto (Data Transfer Objects) - простые контейнеры данных без логики;
2. controller - контроллеры, которые делегируют вызовы сервисам;
3. config - конфигурационные классы (Security, JWT);
4. entity - JPA-сущности (аннотации + геттеры/сеттеры);
5. repository - интерфейсы Spring Data JPA;
6. RunwiseApplication.class - точка входа.

## Результаты покрытия

![JaCoCo Report](./images/jacoco-report.png)

# Отчёт Pytest (ML Service)

## Настройка тестирования

Для тестирования ML-сервиса используется фреймворк **Pytest**. Тесты находятся в файле `test_model.py`. Запуск осуществляется командой:

```bash
pytest test_model.py -v
```

## Результаты тестирования

![Pytest Results](./images/pytest-report.png)

# Отчёт Jest (Frontend)

## Настройка тестирования

Для тестирования фронтенда используется **Jest** (встроенный в `react-scripts`) совместно с **React Testing Library**. Запуск тестов с генерацией отчёта о покрытии:

```bash
npm test -- --coverage --watchAll=false
```

## Результаты тестирования

![Jest Results](./images/pytest-report.png)

Низкое покрытие для некоторых файлов (например, src/pages) объясняется тем, что часть компонентов содержит сложную разметку (JSX) и CSS-стили, которые не требуют покрытия unit-тестами. Основная бизнес-логика (хуки AuthContext, утилиты api.ts, компонент Icon) покрыта на 60–87%.