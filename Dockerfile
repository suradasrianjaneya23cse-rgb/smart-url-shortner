# ==========================================
# Stage 1: Build the JAR using Maven & JDK 17
# ==========================================
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy pom.xml first to cache Maven dependencies across builds
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code and package the executable JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# ==========================================
# Stage 2: Lightweight Java 17 Runtime Image
# ==========================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create a non-root user and group for container security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only the packaged JAR from the build stage
COPY --from=build /app/target/*.jar app.jar
RUN chown appuser:appgroup app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
