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
                .route("forum", r -> r.path("/api/forum/**").uri("lb://forum"))
                .route("localisation", r -> r.path("/localisation/**").uri("lb://localisation"))
                .route("prestation-auth", r -> r.path("/auth/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("reservation-prefixed", r -> r.path("/reservation/api/**")
                        .filters(f -> f
                                .stripPrefix(1)
                                .removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://reservation"))
                .route("reservation-services", r -> r.path("/api/services/*/reservations/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://reservation"))
                .route("reservation", r -> r.path("/api/reservations/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://reservation"))
                .route("prestation-services", r -> r.path("/api/services/**")
                        .filters(f -> f.removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("prestation", r -> r.path("/prestation/**")
                        .filters(f -> f
                                .stripPrefix(1)
                                .removeResponseHeader("Access-Control-Allow-Credentials"))
                        .uri("lb://prestation"))
                .route("promotion", r -> r.path("/api/promotions/**").uri("lb://promotion"))
                .build();
    }
}