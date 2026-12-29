package tn.esprit.spring.promotion.client;

import feign.FeignException;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import tn.esprit.spring.promotion.dto.ProduitDTO;

import java.util.List;

@Component
public class ProduitClientFallbackFactory implements FallbackFactory<ProduitClient> {

    @Override
    public ProduitClient create(Throwable cause) {
        return new ProduitClient() {
            @Override
            public List<ProduitDTO> findAll() {
                throw erreur(cause);
            }

            @Override
            public ProduitDTO findById(Long id) {
                throw erreur(cause);
            }
        };
    }

    private ProduitIndisponibleException erreur(Throwable cause) {
        if (cause instanceof FeignException.NotFound) {
            return new ProduitIndisponibleException(HttpStatus.NOT_FOUND, "Produit introuvable", cause);
        }
        return new ProduitIndisponibleException(HttpStatus.SERVICE_UNAVAILABLE, "Appel au service produit impossible", cause);
    }
}