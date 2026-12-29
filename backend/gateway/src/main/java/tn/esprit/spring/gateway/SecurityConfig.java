package tn.esprit.spring.gateway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import reactor.core.publisher.Mono;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    private static final List<String> CLIENT_IDS = List.of("produit-service", "prestation");
    @Bean
    public SecurityWebFilterChain securityWebFilterChain(
            ServerHttpSecurity serverHttpSecurity,
            KeycloakReactiveRoleConverter jwtAuthenticationConverter
    ){
        return serverHttpSecurity
                .cors(Customizer.withDefaults())
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .authorizeExchange(exchange -> exchange
                        .pathMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .pathMatchers(HttpMethod.POST, "/auth/register", "/prestation/auth/register").permitAll()
                        .pathMatchers("/eureka/**", "/actuator/**", "/prestation/auth/**").permitAll()
                        .pathMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/webjars/**",
                                "/v3/api-docs/**",
                                "/*/v3/api-docs/**",
                                "/forum/v3/api-docs",
                                "/forum/swagger-ui/**",
                                "/forum/api-docs/**",
                                "/evenement/v3/api-docs",
                                "/evenement/swagger-ui/**",
                                "/evenement/api-docs/**",
                                "/reservation/v3/api-docs",
                                "/reservation/swagger-ui/**",
                                "/reservation/api-docs/**",
                                "/promotion/v3/api-docs",
                                "/promotion/swagger-ui/**",
                                "/promotion/api-docs/**"
                        ).permitAll()
                        .pathMatchers(HttpMethod.POST, "/api/produits/**").hasRole("ADMIN")
                        .pathMatchers(HttpMethod.PUT, "/api/produits/**").hasRole("ADMIN")
                        .pathMatchers(HttpMethod.DELETE, "/api/produits/**").hasRole("ADMIN")
                        .pathMatchers(HttpMethod.GET, "/api/produits/*/commandes").authenticated()
                        .anyExchange().authenticated()
                )
                .oauth2ResourceServer(oauth -> oauth
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                )
                .build();
    }

    @Bean
    public Converter<Jwt, Mono<AbstractAuthenticationToken>> jwtAuthenticationConverter() {
        Converter<Jwt, AbstractAuthenticationToken> delegate = jwt -> {
            Set<GrantedAuthority> authorities = new HashSet<>();

            Map<String, Object> resourceAccess = jwt.getClaim("resource_access");
            if (resourceAccess != null) {
                for (String clientId : CLIENT_IDS) {
                    if (resourceAccess.get(clientId) instanceof Map<?, ?> clientMap) {
                        Object rolesObj = clientMap.get("roles");
                        if (rolesObj instanceof Collection<?> roles) {
                            for (Object role : roles) {
                                authorities.add(new SimpleGrantedAuthority("ROLE_" + role.toString().toUpperCase()));
                            }
                        }
                    }
                }
            }

            Map<String, Object> realmAccess = jwt.getClaim("realm_access");
            if (realmAccess != null && realmAccess.get("roles") instanceof Collection<?> roles) {
                for (Object role : roles) {
                    authorities.add(new SimpleGrantedAuthority("ROLE_" + role.toString().toUpperCase()));
                }
            }

            String principal = jwt.getClaimAsString("preferred_username");
            return new JwtAuthenticationToken(
                    jwt,
                    authorities,
                    principal != null ? principal : jwt.getSubject()
            );
        };

        return new ReactiveJwtAuthenticationConverterAdapter(delegate);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
                "http://localhost:4200",
                "http://127.0.0.1:4200",
                "http://localhost:8099",
                "http://127.0.0.1:8099",
                "http://localhost:8085",
                "http://localhost:8199"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}