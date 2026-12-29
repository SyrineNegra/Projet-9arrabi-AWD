package tn.esprit.spring.produit.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.OAuthScope;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.security.OAuthFlow;
import io.swagger.v3.oas.models.security.OAuthFlows;
import io.swagger.v3.oas.models.security.Scopes;
import io.swagger.v3.oas.models.security.SecurityScheme.Type;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@OpenAPIDefinition(
        info = @Info(title = "Microservice Produit API", version = "1.0"),
        security = @SecurityRequirement(name = "keycloak_oauth2")
)
@SecurityScheme(
        name = "keycloak_oauth2",
        type = SecuritySchemeType.OAUTH2,
        flows = @io.swagger.v3.oas.annotations.security.OAuthFlows(
                authorizationCode = @io.swagger.v3.oas.annotations.security.OAuthFlow(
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

    private static final String AUTH_URL =
            "http://localhost:8180/realms/9arrabi_Realm/protocol/openid-connect/auth";
    private static final String TOKEN_URL =
            "http://localhost:8180/realms/9arrabi_Realm/protocol/openid-connect/token";

    @Bean
    public OpenAPI customOpenAPI() {
        Scopes scopes = new Scopes()
                .addString("openid", "OpenID Connect")
                .addString("profile", "User profile")
                .addString("email", "User email");

        io.swagger.v3.oas.models.security.SecurityScheme oauthScheme =
                new io.swagger.v3.oas.models.security.SecurityScheme()
                        .type(Type.OAUTH2)
                        .description("Keycloak OAuth2 - Gateway")
                        .flows(new OAuthFlows()
                                .authorizationCode(new OAuthFlow()
                                        .authorizationUrl(AUTH_URL)
                                        .tokenUrl(TOKEN_URL)
                                        .scopes(scopes)));

        return new OpenAPI()
                .info(new io.swagger.v3.oas.models.info.Info()
                        .title("Microservice Produit API")
                        .version("1.0")
                        .contact(new Contact().name("9arrabi")))
                .servers(List.of(
                        new Server().url("http://localhost:8085").description("Gateway"),
                        new Server().url("http://localhost:8098").description("Produit direct")
                ))
                .components(new Components().addSecuritySchemes("keycloak_oauth2", oauthScheme))
                .addSecurityItem(new io.swagger.v3.oas.models.security.SecurityRequirement()
                        .addList("keycloak_oauth2"));
    }
}