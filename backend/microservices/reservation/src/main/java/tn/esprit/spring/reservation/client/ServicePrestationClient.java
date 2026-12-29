package tn.esprit.spring.reservation.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import tn.esprit.spring.reservation.dto.ServicePrestationDto;

import java.util.List;

@FeignClient(name = "prestation", url = "${prestation.service.url:}")
public interface ServicePrestationClient {

    @GetMapping("/api/services")
    List<ServicePrestationDto> findAll();

    @GetMapping("/api/services/{id}")
    ServicePrestationDto findById(@PathVariable("id") Long id);
}
