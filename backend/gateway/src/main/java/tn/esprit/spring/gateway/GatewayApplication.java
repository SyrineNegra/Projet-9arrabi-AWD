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
                .route("evenement", r -> r.path("/evenement/**").uri("lb://evenement"))
                .route("forum", r -> r.path("/forum/**").uri("lb://forum"))
                .route("localisation", r -> r.path("/localisation/**").uri("lb://localisation"))
                .route("prestation", r -> r.path("/prestation/**")
                        .filters(f -> f.dedupeResponseHeader("Access-Control-Allow-Origin Access-Control-Allow-Credentials", "RETAIN_FIRST"))
                        .uri("lb://prestation"))
                .route("promotion", r -> r.path("/promotion/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://promotion"))
                .route("reservation", r -> r.path(
                        "/api/reservations/**",
                        "/api/services/*/reservations",
                        "/api/services/*/reservations/**",
                        "/api/services/*/creneaux",
                        "/api/services/*/creneaux/**"
                ).uri("lb://reservation"))
                .route("reservation-prefix", r -> r.path("/reservation/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://reservation"))
                .build();

    }
}
