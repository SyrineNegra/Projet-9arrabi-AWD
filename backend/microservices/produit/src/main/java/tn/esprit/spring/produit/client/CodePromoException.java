package tn.esprit.spring.produit.client;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class CodePromoException extends ResponseStatusException {
    public CodePromoException(HttpStatus status, String message, Throwable cause) {
        super(status, message, cause);
    }
}