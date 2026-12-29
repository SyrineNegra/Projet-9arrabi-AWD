package tn.esprit.spring.evenement.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import tn.esprit.spring.evenement.dto.LocalisationDTO;


@FeignClient(name = "localisation", fallbackFactory = LocalisationClientFallbackFactory.class)
public interface LocalisationClient {

    @GetMapping("/localisation/{id}")
    LocalisationDTO findById(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authorization);
}