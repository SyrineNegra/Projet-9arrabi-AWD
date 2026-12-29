package tn.esprit.spring.promotion;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@OpenAPIDefinition(
		info = @Info(
				title = "API Microservice Promotion",
				version = "1.0",
				description = "Gestion des campagnes promotionnelles et des codes promo (génération, validation, consommation de quota et révocation)."
		)
)
@EnableFeignClients(basePackages = "tn.esprit.spring.promotion.client")
public class PromotionApplication {

	public static void main(String[] args) {
		SpringApplication.run(PromotionApplication.class, args);
	}

}
