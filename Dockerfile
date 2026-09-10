# ============ Stage 1: Build ============
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# Копируем pom.xml и качаем зависимости (кешируется)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Копируем исходники и собираем
COPY src ./src
RUN mvn clean package -DskipTests

# ============ Stage 2: Runtime ============
FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=build /app/target/runwise-backend-1.0.0.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]