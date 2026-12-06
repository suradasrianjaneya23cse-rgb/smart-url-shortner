# Shortly Backend — Spring Boot 3.x URL Shortener Service

A production-ready Java 17 + Spring Boot 3.x REST API service for shortening URLs, supporting Base62 encoding, custom aliases, URL expiration, click analytics, and PostgreSQL / H2 database fallback.

---

## 🛠️ Technology Stack

- **Java 17+**
- **Spring Boot 3.2.5**
- **Spring Web** (REST APIs & HTTP 302 Redirects)
- **Spring Data JPA** (ORM Layer)
- **PostgreSQL** (Production DB) & **H2** (In-Memory Local Dev Fallback)
- **Lombok** (Boilerplate reduction)
- **Bean Validation** (`jakarta.validation`)
- **Maven** (`pom.xml`)

---

## 🚀 Getting Started

### Prerequisites

- **Java 17** or higher (`java -version`)
- **Maven 3.8+** (`mvn -version`)

### Quick Start (Local Development with H2)

1. Open a terminal in the `server/` directory:
   ```bash
   cd server
   ```
2. Run the Spring Boot application using Maven:
   ```bash
   mvn spring-boot:run
   ```
3. The server will start on default port **`8080`**.
4. H2 Web Console will be accessible at: `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:shortlydb`
   - Username: `sa`
   - Password: *(leave blank)*

---

## ⚙️ Environment Variables

The application can be configured via environment variables or via `application.yml`:

| Environment Variable | Description | Default Value |
| -------------------- | ----------- | ------------- |
| `PORT` | HTTP Server Port | `8080` |
| `APP_BASE_URL` | Base URL used to construct short URLs | `https://shortly.com` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | `http://localhost:3000,http://localhost:5173` |
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC Connection URL | `jdbc:h2:mem:shortlydb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE` |
| `SPRING_DATASOURCE_USERNAME` | Database Username | `sa` |
| `SPRING_DATASOURCE_PASSWORD` | Database Password | *(empty)* |
| `SPRING_DATASOURCE_DRIVER` | JDBC Driver Class | `org.h2.Driver` (or `org.postgresql.Driver`) |

### Example: Running with PostgreSQL

```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/shortly_db
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=secret
export SPRING_DATASOURCE_DRIVER=org.postgresql.Driver
mvn spring-boot:run
```

---

## 📌 API Endpoints

### URL Shortener Endpoints (`/api/urls`)

- **`POST /api/urls/shorten`**
  - **Description**: Creates a shortened URL.
  - **Request Body**:
    ```json
    {
      "url": "https://example.com/very/long/url",
      "customAlias": "my-custom-code",
      "expiresAt": "2026-12-31T23:59:59"
    }
    ```
  - **Response** (`201 Created`):
    ```json
    {
      "shortCode": "my-custom-code",
      "shortUrl": "https://shortly.com/my-custom-code",
      "originalUrl": "https://example.com/very/long/url",
      "clickCount": 0,
      "clicks": 0,
      "createdAt": "2026-07-26T08:30:00",
      "expiresAt": "2026-12-31T23:59:59"
    }
    ```

- **`GET /api/urls/{shortCode}`**
  - **Description**: Returns URL details without performing a redirect or incrementing click count.
  - **Response** (`200 OK`): `UrlResponse` object.

- **`GET /api/urls/{shortCode}/stats`**
  - **Description**: Returns click analytics and metadata.
  - **Response** (`200 OK`):
    ```json
    {
      "shortCode": "my-custom-code",
      "originalUrl": "https://example.com/very/long/url",
      "clickCount": 42,
      "createdAt": "2026-07-26T08:30:00",
      "expiresAt": null
    }
    ```

- **`GET /api/urls`**
  - **Description**: Lists all created URLs with pagination.
  - **Query Parameters**: `page` (default 0), `size` (default 20), `sort`.
  - **Response** (`200 OK`): Spring Data `Page<UrlResponse>`.

- **`DELETE /api/urls/{shortCode}`**
  - **Description**: Deletes a short URL mapping.
  - **Response** (`200 OK`): `{ "message": "URL with short code '...' successfully deleted" }`.

---

### Root-Level Redirect Endpoint

- **`GET /{shortCode}`**
  - **Description**: Resolves short code, increments `clickCount`, and issues a `302 Found` HTTP redirect to the original URL.
  - **Error Responses**:
    - `404 Not Found` if short code doesn't exist.
    - `410 Gone` if the short link has expired.

---

## 🧮 Short Code Encoding Strategy

Auto-generated short codes utilize **Base62 encoding** (`0-9`, `a-z`, `A-Z`) applied to the database row's unique auto-increment ID (`UrlMapping.id`).
- Unique numeric ID `1` -> Base62 short code `"1"`
- Unique numeric ID `125` -> Base62 short code `"21"`
- Custom aliases are validated against character set `[a-zA-Z0-9_-]` and checked for uniqueness prior to persistence.

---

## 🐳 Docker, Jenkins, and Kubernetes

Deployment assets are provided at the repository root:

- `docker-compose.yml` runs PostgreSQL, the Spring Boot API, and the React client.
- `server/Dockerfile` and `client/Dockerfile` build the two application images.
- `Jenkinsfile` runs backend tests and the client build, publishes Docker Hub images, and can optionally update existing Kubernetes deployments.
- `k8s/` contains Kustomize manifests for PostgreSQL, backend, frontend, and ingress.

### Run locally with Docker Compose

From the repository root:

```bash
Copy-Item .env.example .env
docker compose up --build
```

Open the frontend at `http://localhost:3000`. Local short links use `http://localhost:8080`. The PostgreSQL data is stored in the `postgres_data` named volume. The credentials in `.env.example` are for local development only.

### Jenkins setup

Use a Linux Jenkins agent with Maven, Node.js, Docker CLI, and (for Kubernetes deployments) `kubectl` installed. Configure a Jenkins username/password credential named `dockerhub-credentials`. Set the pipeline's `IMAGE_NAMESPACE` parameter to your Docker Hub username or organization.

To enable the optional Kubernetes deployment stage, create a Jenkins secret-file credential named `shortly-kubeconfig`; bootstrap the namespace and workloads using the Kubernetes instructions below first.

### Deploy to Kubernetes

Install an Ingress controller and provide a TLS secret named `shortly-com-tls` for `shortly.com`. Set the image names in `k8s/kustomization.yaml` to your Docker Hub namespace. Create the namespace and application secrets, then apply the manifests:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl -n shortly create secret generic shortly-secrets --from-literal=POSTGRES_PASSWORD='<strong-password>' --from-literal=JWT_SECRET='<strong-random-secret>'
kubectl apply -k k8s/
```

The Kubernetes deployment expects publicly pullable Docker Hub images unless you configure an image pull secret. Replace the sample secrets and image namespace before deploying.
