# Defect Management Platform

A production-grade defect management platform similar to JIRA, built with microservices architecture.

## Technology Stack

### Backend
- Java 21
- Spring Boot 3.x
- Spring Cloud
- MySQL 8.x
- Flyway
- Spring Security
- JWT Authentication
- Docker
- Docker Compose

### Frontend
- React 19+
- TypeScript
- Vite
- Material UI
- Redux Toolkit
- TanStack Query
- Axios

## Architecture

The platform consists of the following microservices:

1. **API Gateway** - Routes requests, handles authentication, rate limiting
2. **Authentication Service** - Manages user authentication, registration, JWT tokens
3. **User Service** - Manages user profiles and preferences
4. **Project Service** - Manages projects and project membership
5. **Issue Service** - Manages issues (bugs, tasks, stories, epics)
6. **Notification Service** - Handles email and in-app notifications

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Java 21 (for local development)
- Node.js 18+ (for frontend development)

### Running with Docker Compose

1. Clone the repository
2. Navigate to the project root
3. Run: `docker-compose up --build`

The services will be available at:
- API Gateway: http://localhost:8080
- Auth Service: http://localhost:8081
- User Service: http://localhost:8082
- Project Service: http://localhost:8083
- Issue Service: http://localhost:8084
- Notification Service: http://localhost:8085
- Frontend: http://localhost

### Running Individually (for development)

Each service is a Spring Boot application and can be run with:
```bash
./mvnw spring-boot:run
```

The frontend can be run with:
```bash
npm run dev
```

## Database

The platform uses MySQL 8.0. The database schema is managed by Flyway migrations located in each service's `src/main/resources/db/migration` directory.

## API Documentation

Once the services are running, you can access the Swagger UI for each service at:
- Auth Service: http://localhost:8081/swagger-ui.html
- User Service: http://localhost:8082/swagger-ui.html
- Project Service: http://localhost:8083/swagger-ui.html
- Issue Service: http://localhost:8084/swagger-ui.html
- Notification Service: http://localhost:8085/swagger-ui.html

## Testing

To run tests for a service:
```bash
./mvnw test
```

## CI/CD

The platform includes a GitHub Actions workflow for continuous integration and deployment. The workflow runs on every push to the main branch and includes:
- Building the Docker images
- Running unit and integration tests
- Performing static code analysis
- Pushing Docker images to a registry
- Deploying to a staging environment

## License

This project is licensed under the MIT License.