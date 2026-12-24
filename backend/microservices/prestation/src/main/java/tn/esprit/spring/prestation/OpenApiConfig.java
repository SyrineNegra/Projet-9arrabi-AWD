package tn.esprit.spring.prestation;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.OAuthFlow;
import io.swagger.v3.oas.annotations.security.OAuthFlows;
import io.swagger.v3.oas.annotations.security.OAuthScope;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(title = "Microservice Prestation API", version = "1.0"),
        security = @SecurityRequirement(name = "keycloak_oauth2")
)
@SecurityScheme(
        name = "keycloak_oauth2",
        type = SecuritySchemeType.OAUTH2,
        flows = @OAuthFlows(
                authorizationCode = @OAuthFlow(
                        authorizationUrl = "http://localhost:8180/realms/9arrabi_Realm/protocol/openid-connect/auth",
                        tokenUrl = "http://localhost:8180/realms/9arrabi_Realm/protocol/openid-connect/token",
                        scopes = {
                                @OAuthScope(name = "openid", description = "OpenID Connect"),
                                @OAuthScope(name = "profile", description = "User profile"),
                                @OAuthScope(name = "email", description = "User email")
                        }
                )
        )
)
public class OpenApiConfig {
}