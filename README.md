# Smart URL Shortener

A beginner-friendly, production-style **Java 17 & Spring Boot** backend application that converts long URLs into unique short URLs, redirects users to the original URLs, tracks access click counts, and automates build & deployment with **MySQL, Docker, Docker Compose, and Jenkins**.

---

## 1. Architecture Overview

The application follows a clean **Layered Architecture**:

- **Controller Layer (`controller/`)**: Handles incoming HTTP requests, validates DTOs, and returns proper HTTP status codes (`UrlController`, `RedirectController`).
- **Service Layer (`service/`)**: Contains business logic, URL validation, Base62 short code generation with collision handling, and click tracking (`UrlShortenerService`, `UrlShortenerServiceImpl`, `ShortCodeGenerator`).
- **Repository Layer (`repository/`)**: Interfaces with MySQL via Spring Data JPA (`UrlMappingRepository`).
- **Entity & DTO Layers (`entity/`, `dto/`)**: Separates database tables (`UrlMapping`) from API payloads (`ShortenUrlRequest`, `UrlResponse`, `MessageResponse`, `ErrorResponse`).
- **Exception Layer (`exception/`)**: Centralized `@RestControllerAdvice` (`GlobalExceptionHandler`) returning clean JSON errors for invalid URLs (`400`) and missing short codes (`404`).

```text
Client / Postman
      │
      ▼
Controller Layer (UrlController, RedirectController)
      │
      ▼
Service Layer (UrlShortenerServiceImpl, ShortCodeGenerator)
      │
      ▼
Repository Layer (UrlMappingRepository - Spring Data JPA)
      │
      ▼
MySQL Database (url_mappings table)
```

---

## 2. Prerequisites

- **Java 17+** (Temurin / OpenJDK)
- **Apache Maven 3.9+**
- **MySQL 8.0** (for running locally without Docker)
- **Docker & Docker Compose** (for containerized setup)
- **Git & GitHub account**
- **Jenkins** (with Maven, JDK 17, Git, and Docker installed on the Jenkins agent)
- **Postman** (for API testing)

---

## 3. Running Locally (Without Docker)

1. **Create a MySQL database** (or let Hibernate auto-create it if your user has permissions):
   ```sql
   CREATE DATABASE url_shortener;
   ```
2. **Set environment variables** (never hardcode database passwords):

   **PowerShell (Windows):**
   ```powershell
   $env:SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/url_shortener?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   $env:SPRING_DATASOURCE_USERNAME="root"
   $env:SPRING_DATASOURCE_PASSWORD="your_mysql_password"
   $env:APP_BASE_URL="http://localhost:8080"
   ```

   **Bash (Linux/macOS):**
   ```bash
   export SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/url_shortener?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   export SPRING_DATASOURCE_USERNAME="root"
   export SPRING_DATASOURCE_PASSWORD="your_mysql_password"
   export APP_BASE_URL="http://localhost:8080"
   ```

3. **Run unit & integration tests:**
   ```bash
   mvn test
   ```

4. **Start the application:**
   ```bash
   mvn spring-boot:run
   ```
   The API will be available at `http://localhost:8080`.

---

## 4. Running with Docker & Docker Compose

1. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set strong passwords for `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD`.

2. **Build and start MySQL + Spring Boot containers:**
   ```bash
   docker compose up -d --build
   ```

3. **Check container status and logs:**
   ```bash
   docker compose ps
   docker compose logs -f app
   ```

4. **Verify health endpoint:**
   ```bash
   curl http://localhost:8080/actuator/health
   ```

5. **Stop containers:**
   ```bash
   docker compose down
   ```
   *(Add `-v` only if you want to delete persisted MySQL data: `docker compose down -v`.)*

---

## 5. REST API Documentation

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/urls/shorten` | Create a shortened URL | `201 Created` |
| `GET` | `/{shortCode}` | Redirect to the original URL & increment click count | `302 Found` |
| `GET` | `/api/urls/{shortCode}` | Get metadata and click count for a short URL | `200 OK` |
| `GET` | `/api/urls` | List all shortened URLs | `200 OK` |
| `DELETE` | `/api/urls/{shortCode}` | Delete a shortened URL | `200 OK` |

### Example Requests & Responses

#### Create Short URL (`POST /api/urls/shorten`)
**Request Body:**
```json
{
  "originalUrl": "https://spring.io/projects/spring-boot"
}
```
**Response (`201 Created`):**
```json
{
  "id": 1,
  "originalUrl": "https://spring.io/projects/spring-boot",
  "shortCode": "aB3xY9z",
  "shortUrl": "http://localhost:8080/aB3xY9z",
  "clickCount": 0,
  "createdAt": "2026-12-04T10:30:00"
}
```

#### Redirect (`GET /{shortCode}`)
Returns `302 Found` with `Location: https://spring.io/projects/spring-boot` and increments `clickCount` by `1`.
*(Tip for Postman: disable **Automatically follow redirects** in Postman Settings to inspect the `302` response and `Location` header, or leave it enabled to follow the redirect.)*

#### Error Response (`400 Bad Request` / `404 Not Found`)
```json
{
  "timestamp": "2026-12-04T10:35:00",
  "status": 404,
  "error": "Not Found",
  "message": "Short URL not found for code: unknown",
  "path": "/api/urls/unknown"
}
```

---

## 6. Jenkins CI/CD Workflow

The `Jenkinsfile` automates the full pipeline:

1. **Checkout**: Pulls the latest source code from GitHub.
2. **Build**: Compiles Java 17 code with `mvn -B clean compile`.
3. **Test**: Executes unit & integration tests (`mvn -B test`) and publishes JUnit XML reports.
4. **Package**: Builds the Spring Boot fat JAR (`mvn -B package -DskipTests`).
5. **Build Docker Image**: Builds `smart-url-shortener:<BUILD_NUMBER>` and `smart-url-shortener:latest`.
6. **Deploy with Docker Compose**: Injects `mysql-password` and `mysql-root-password` from Jenkins Credentials and runs `docker compose up -d --build`.

### Jenkins Prerequisites
- Configure **Tools** (`Manage Jenkins -> Tools`):
  - JDK named `JDK-17`
  - Maven named `Maven-3.9`
- Configure **Credentials** (`Manage Jenkins -> Credentials -> System -> Global credentials`):
  - Secret text with ID `mysql-password`
  - Secret text with ID `mysql-root-password`
- Ensure the `jenkins` user has permission to run `docker` commands (`sudo usermod -aG docker jenkins`).
