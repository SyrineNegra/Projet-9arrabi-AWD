package tn.esprit.spring.produit.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import tn.esprit.spring.produit.web.dto.AppliquerCodePromoResponse;

@FeignClient(name = "promotion")
public interface CodePromoClient {

    @GetMapping("/api/code-promo/valider/{code}")
    AppliquerCodePromoResponse valider(@PathVariable("code") String code);

    @PostMapping("/api/code-promo/utiliser/{code}")
    AppliquerCodePromoResponse utiliser(@PathVariable("code") String code);
}