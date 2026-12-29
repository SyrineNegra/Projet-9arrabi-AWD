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
                .route("produit", r -> r.path("/api/produits/**", "/api/commandes/**")
                        .uri("lb://produit"))
                .route("produit-doc", r -> r.path("/produit/v3/api-docs/**")
                        .uri("lb://produit"))
                .route("evenement", r -> r.path("/api/evenements/**").uri("lb://evenement"))
                .route("evenement-doc", r -> r.path("/evenement/v3/api-docs/**").uri("lb://evenement"))
                .route("localisation", r -> r.path("/localisation/**").uri("lb://localisation"))
                .route("prestation-auth", r -> r.path("/auth/**").uri("lb://prestation"))
                .route("reservation", r -> r.path("/api/reservations/**", "/api/services/*/reservations/**", "/api/services/*/creneaux/**").uri("lb://reservation"))
                .route("reservation-doc", r -> r.path("/reservation/v3/api-docs/**").uri("lb://reservation"))

                .route("prestation-services", r -> r.path("/api/services/**")
                        .uri("lb://prestation"))
                .route("prestation", r -> r.path("/prestation/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://prestation"))
                .route("devis", r -> r.path("/api/devis/**")
                        .uri("lb://prestation"))
                .route("promotion", r -> r.path("/api/promotions/**", "/promotion/v3/api-docs").uri("lb://promotion"))
                .route("code-promo", r -> r.path("/api/code-promo/**").uri("lb://promotion"))
                .route("participations", r -> r.path("/api/participations/**", "/api/evenements/participations/**")
                        .filters(f -> f.rewritePath("^/api/evenements(?<segment>.*)$", "${segment}"))
                        .uri("lb://evenement"))
                .route("forum", r -> r.path("/api/forum/**", "/forum/**")
                        .filters(f -> f.removeRequestHeader("Cookie"))
                        .uri("lb://forum"))
                .build();
    }
}