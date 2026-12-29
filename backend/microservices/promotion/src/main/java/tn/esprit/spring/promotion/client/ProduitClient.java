package tn.esprit.spring.promotion.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import tn.esprit.spring.promotion.dto.ProduitDTO;

import java.util.List;

@FeignClient(name = "produit", fallbackFactory = ProduitClientFallbackFactory.class)
public interface ProduitClient {

    @GetMapping("/produit")
    List<ProduitDTO> findAll();

    @GetMapping("/produit/{id}")
    ProduitDTO findById(@PathVariable("id") Long id);
}