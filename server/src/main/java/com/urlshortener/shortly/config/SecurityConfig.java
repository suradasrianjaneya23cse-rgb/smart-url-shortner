
package com.urlshortener.shortly.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.http.HttpStatus;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {})
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .exceptionHandling(exception -> exception
    .authenticationEntryPoint((request, response, authException) -> {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.getWriter().write("{\"timestamp\":\"" + java.time.LocalDateTime.now() +
                "\",\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Authentication is required\",\"path\":\"" +
                request.getRequestURI() + "\"}");
    })
)
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**", "/").permitAll()
    .requestMatchers("/error").permitAll()
    .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/urls/validate/**").permitAll()
    .requestMatchers(org.springframework.http.HttpMethod.GET, "/{shortCode:[a-zA-Z0-9_-]+}", "/{shortCode:[a-zA-Z0-9_-]+}/**").permitAll()
    .anyRequest().authenticated()
)
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
