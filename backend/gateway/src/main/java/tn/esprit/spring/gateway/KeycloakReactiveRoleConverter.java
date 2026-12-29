package tn.esprit.spring.gateway;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
public class KeycloakReactiveRoleConverter implements Converter<Jwt, Mono<AbstractAuthenticationToken>> {

    private static final List<String> ROLE_CLIENT_IDS = List.of(
            "produit-service",
            "prestation",
            "gateway"
    );

    private final Converter<Jwt, Mono<AbstractAuthenticationToken>> adapter;

    public KeycloakReactiveRoleConverter() {
        Converter<Jwt, AbstractAuthenticationToken> delegate = token -> {
            Set<GrantedAuthority> authorities = new HashSet<>();

            Map<String, Object> resourceAccess = token.getClaim("resource_access");
            if (resourceAccess != null) {
                for (String clientId : ROLE_CLIENT_IDS) {
                    if (resourceAccess.get(clientId) instanceof Map<?, ?> clientMap) {
                        Object rolesObj = clientMap.get("roles");
                        if (rolesObj instanceof Collection<?> roles) {
                            for (Object role : roles) {
                                if (role != null) {
                                    authorities.add(new SimpleGrantedAuthority(
                                            "ROLE_" + role.toString().trim().toUpperCase()
                                    ));
                                }
                            }
                        }
                    }
                }
            }

            Map<String, Object> realmAccess = token.getClaim("realm_access");
            if (realmAccess != null && realmAccess.get("roles") instanceof Collection<?> roles) {
                for (Object role : roles) {
                    if (role != null) {
                        authorities.add(new SimpleGrantedAuthority(
                                "ROLE_" + role.toString().trim().toUpperCase()
                        ));
                    }
                }
            }

            String principal = token.getClaimAsString("preferred_username");
            return new JwtAuthenticationToken(
                    token,
                    authorities,
                    principal != null && !principal.isBlank() ? principal : token.getSubject()
            );
        };

        this.adapter = new ReactiveJwtAuthenticationConverterAdapter(delegate);
    }

    @Override
    public Mono<AbstractAuthenticationToken> convert(Jwt jwt) {
        return adapter.convert(jwt);
    }
}