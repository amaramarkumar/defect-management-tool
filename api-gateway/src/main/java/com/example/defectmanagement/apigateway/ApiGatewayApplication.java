package com.example.defectmanagement.apigateway;

import com.example.defectmanagement.apigateway.filter.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableDiscoveryClient
@RequiredArgsConstructor
public class ApiGatewayApplication {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // Auth service - no authentication required (but we'll still apply rate limiting)
                .route("auth-service", r -> r.path("/api/auth/**")
                        .filters(f -> f
                                .filter(jwtAuthenticationFilter) // Still apply JWT filter (will pass through for auth endpoints)
                                .requestRateLimiter(c -> c.setRateLimiter("auth-service-rate-limiter"))
                        )
                        .uri("lb://auth-service"))

                // User service - requires authentication
                .route("user-service", r -> r.path("/api/users/**")
                        .filters(f -> f
                                .filter(jwtAuthenticationFilter)
                                .requestRateLimiter(c -> c.setRateLimiter("user-service-rate-limiter"))
                        )
                        .uri("lb://user-service"))

                // Project service - requires authentication
                .route("project-service", r -> r.path("/api/projects/**")
                        .filters(f -> f
                                .filter(jwtAuthenticationFilter)
                                .requestRateLimiter(c -> c.setRateLimiter("project-service-rate-limiter"))
                        )
                        .uri("lb://project-service"))

                // Issue service - requires authentication
                .route("issue-service", r -> r.path("/api/issues/**")
                        .filters(f -> f
                                .filter(jwtAuthenticationFilter)
                                .requestRateLimiter(c -> c.setRateLimiter("issue-service-rate-limiter"))
                        )
                        .uri("lb://issue-service"))

                // Notification service - requires authentication
                .route("notification-service", r -> r.path("/api/notifications/**")
                        .filters(f -> f
                                .filter(jwtAuthenticationFilter)
                                .requestRateLimiter(c -> c.setRateLimiter("notification-service-rate-limiter"))
                        )
                        .uri("lb://notification-service"))
                .build();
    }
}