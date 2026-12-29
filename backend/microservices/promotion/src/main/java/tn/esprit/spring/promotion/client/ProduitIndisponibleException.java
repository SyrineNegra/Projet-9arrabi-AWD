package tn.esprit.spring.promotion.client;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class ProduitIndisponibleException extends ResponseStatusException {
    public ProduitIndisponibleException(HttpStatus status, String message, Throwable cause) {
        super(status, message, cause);
    }
}