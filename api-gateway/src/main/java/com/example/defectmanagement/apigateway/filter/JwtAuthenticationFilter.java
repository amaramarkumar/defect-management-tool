package com.example.defectmanagement.apigateway.filter;

import com.example.defectmanagement.apigateway.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter implements GatewayFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private static final String AUTHORIZATION_HEADER = "Authorization";

    @Override
    public Mono<Void> filter(ServerHttpRequest request, GatewayFilterChain chain) {
        // Skip authentication for auth service endpoints
        if (request.getPath().value().startsWith("/api/auth/")) {
            return chain.filter(request);
        }

        // Extract token from header
        String token = request.getHeaders().getFirst(AUTHORIZATION_HEADER);
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        // Validate token
        if (token != null && jwtTokenProvider.validateToken(token)) {
            // Set user info in request headers for downstream services
            String username = jwtTokenProvider.getUsername(token);
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-Auth-Username", username)
                    .build();
            return chain.filter(modifiedRequest);
        } else {
            // Unauthorized
            ServerHttpResponse response = request.getResponse();
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return response.setComplete();
        }
    }
}