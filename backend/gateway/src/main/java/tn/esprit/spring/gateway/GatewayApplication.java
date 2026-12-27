package tn.esprit.spring.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableDiscoveryClient
public class GatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(GatewayApplication.class, args);
    }

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("produit", r -> r.path("/produit/**").uri("lb://produit"))
                .route("commande", r -> r.path("/commande/**").uri("lb://produit"))
                .route("evenement", r -> r.path("/evenement/**").uri("lb://evenement"))
                .route("forum", r -> r.path("/api/forum/**").uri("lb://forum"))
                .route("localisation", r -> r.path(
                                "/localisation/v3/api-docs/**",
                                "/localisation/api/**")
                        .filters(f -> f
                                .rewritePath("^/localisation/(?<segment>.*)$", "/${segment}")
                                .removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://localisation"))                .route("prestation-auth", r -> r.path("/auth/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("reservation", r -> r.path(
                                "/api/reservations/**",
                                "/api/services/*/reservations/**",
                                "/api/services/*/creneaux/**")
                        .uri("lb://reservation"))
                .route("prestation-services", r -> r.path("/api/services/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("prestation", r -> r.path("/prestation/**")
                        .filters(f -> f
                                .stripPrefix(1)
                                .removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("devis", r -> r.path("/api/devis/**")
                        .uri("lb://prestation"))
                .route("promotion", r -> r.path("/api/promotions/**").uri("lb://promotion"))
                .route("code-promo", r -> r.path("/api/code-promo/**").uri("lb://promotion"))
                .route("participations", r -> r.path("/participations/**", "/evenement/participations/**").filters(f -> f.rewritePath("^/evenement(?<segment>.*)$", "${segment}").removeResponseHeader("Access-Control-Allow-Credentials")).uri("lb://evenement"))                .build();
    }
}