package tn.esprit.spring.prestation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class PrestationApplication {

    public static void main(String[] args) {
        SpringApplication.run(PrestationApplication.class, args);
    }

}
