package tn.esprit.spring.prestation.control;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import tn.esprit.spring.prestation.dto.KeycloakUserDTO;
import tn.esprit.spring.prestation.entities.ServicePrestation;
import tn.esprit.spring.prestation.repositories.ServicePrestationRepository;
import tn.esprit.spring.prestation.services.KeycloakUserService;

import java.util.List;
import java.util.Map;

@Tag(name = "Authentification & Inscription Keycloak")
@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@RequestMapping("/auth")
public class AuthRestController {

    private final ServicePrestationRepository servicePrestationRepository;

    @Value("${keycloak.auth-server-url:http://localhost:8180}")
    private String keycloakUrl;

    @Value("${keycloak.realm:9arrabi_Realm}")
    private String realm;

    @Value("${keycloak.admin-username:admin}")
    private String adminUsername;

    @Value("${keycloak.admin-password:admin}")
    private String adminPassword;

    private final RestClient restClient = RestClient.create();

    public record RegisterRequest(
            String username,
            String email,
            String firstName,
            String lastName,
            String telephone,
            String password,
            String role
    ) {}

    public record PrestataireContactDTO(
            String id,
            String username,
            String nomComplet,
            String email,
            String telephone,
            int nbPrestations,
            boolean enabled
    ) {}


    @Operation(description = "Crée un nouveau compte utilisateur dans Keycloak avec le rôle client ou prestataire")
    @PostMapping("/register")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.username() == null || req.username().isBlank()
                || req.password() == null || req.password().isBlank()
                || req.email() == null || req.email().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Nom d'utilisateur, email et mot de passe sont obligatoires."));
        }

        String roleName = (req.role() != null) ? req.role().trim().toLowerCase() : "client";
        if (!roleName.equals("client") && !roleName.equals("prestataire")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Rôle invalide. Choisissez 'client' ou 'prestataire'."));
        }

        try {
            String adminToken = getKeycloakAdminToken();

            // Créer l'utilisateur dans le Realm 9arrabi_Realm
            Map<String, Object> userPayload = new java.util.HashMap<>(Map.of(
                    "username", req.username().trim(),
                    "email", req.email().trim(),
                    "firstName", req.firstName() != null ? req.firstName().trim() : "",
                    "lastName", req.lastName() != null ? req.lastName().trim() : "",
                    "enabled", true,
                    "emailVerified", true,
                    "credentials", List.of(Map.of(
                            "type", "password",
                            "value", req.password(),
                            "temporary", false
                    ))
            ));
            if (req.telephone() != null && !req.telephone().isBlank()) {
                userPayload.put("attributes", Map.of("telephone", List.of(req.telephone().trim())));
            }

            restClient.post()
                    .uri(keycloakUrl + "/admin/realms/" + realm + "/users")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(userPayload)
                    .retrieve()
                    .toBodilessEntity();

            List<Map<String, Object>> users = restClient.get()
                    .uri(keycloakUrl + "/admin/realms/" + realm + "/users?username=" + req.username().trim() + "&exact=true")
                    .header("Authorization", "Bearer " + adminToken)
                    .retrieve()
                    .body(List.class);

            String userId = (String) users.get(0).get("id");
            String clientUuid = getPrestationClientUuid(adminToken);

            Map<String, Object> roleObj = restClient.get()
                    .uri(keycloakUrl + "/admin/realms/" + realm + "/clients/" + clientUuid + "/roles/" + roleName)
                    .header("Authorization", "Bearer " + adminToken)
                    .retrieve()
                    .body(Map.class);

            restClient.post()
                    .uri(keycloakUrl + "/admin/realms/" + realm + "/users/" + userId + "/role-mappings/clients/" + clientUuid)
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(List.of(Map.of("id", roleObj.get("id"), "name", roleObj.get("name"))))
                    .retrieve()
                    .toBodilessEntity();

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Compte créé avec succès !",
                    "username", req.username().trim(),
                    "role", roleName
            ));
        } catch (HttpClientErrorException.Conflict e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Ce nom d'utilisateur ou cet email existe déjà."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de la création du compte : " + e.getMessage()));
        }
    }

    @Operation(description = "Récupère la liste des prestataires avec leurs contacts (réservé à l'admin)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/prestataires")
    @SuppressWarnings("unchecked")
    public ResponseEntity<List<PrestataireContactDTO>> getPrestataires() {
        String adminToken = getKeycloakAdminToken();
        String clientUuid = getPrestationClientUuid(adminToken);

        List<Map<String, Object>> kcUsers = restClient.get()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/clients/" + clientUuid + "/roles/prestataire/users")
                .header("Authorization", "Bearer " + adminToken)
                .retrieve()
                .body(List.class);

        List<PrestataireContactDTO> result = new java.util.ArrayList<>();
        if (kcUsers != null) {
            for (Map<String, Object> u : kcUsers) {
                String id = (String) u.get("id");
                String username = (String) u.get("username");
                boolean enabled = Boolean.TRUE.equals(u.get("enabled"));
                String first = u.get("firstName") != null ? u.get("firstName").toString() : "";
                String last = u.get("lastName") != null ? u.get("lastName").toString() : "";
                String fullName = (first + " " + last).trim();
                if (fullName.isEmpty()) fullName = username;
                String email = u.get("email") != null ? u.get("email").toString() : "-";

                String telephone = null;
                if (u.get("attributes") instanceof Map<?, ?> attrs && attrs.get("telephone") instanceof List<?> tels && !tels.isEmpty()) {
                    telephone = tels.get(0).toString();
                }

                List<ServicePrestation> services = servicePrestationRepository.findByPrestataireUsername(username);
                if (telephone == null || telephone.isBlank()) {
                    telephone = services.stream()
                            .map(ServicePrestation::getPrestataireTelephone)
                            .filter(t -> t != null && !t.isBlank())
                            .findFirst()
                            .orElse("Non renseigné");
                }

                result.add(new PrestataireContactDTO(id, username, fullName, email, telephone, services.size(), enabled));
            }
        }
        return ResponseEntity.ok(result);
    }

    @Operation(description = "Active ou désactive un compte prestataire dans Keycloak (réservé à l'admin)")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/prestataires/{userId}/toggle-enabled")
    public ResponseEntity<?> togglePrestataireEnabled(
            @PathVariable String userId,
            @RequestParam boolean enabled) {
        String adminToken = getKeycloakAdminToken();
        restClient.put()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/users/" + userId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("enabled", enabled))
                .retrieve()
                .toBodilessEntity();

        if (!enabled) {
            // Déconnecter les sessions actives du prestataire désactivé
            restClient.post()
                    .uri(keycloakUrl + "/admin/realms/" + realm + "/users/" + userId + "/logout")
                    .header("Authorization", "Bearer " + adminToken)
                    .retrieve()
                    .toBodilessEntity();
        }

        String msg = enabled ? "Compte prestataire réactivé." : "Compte prestataire désactivé.";
        return ResponseEntity.ok(Map.of("message", msg, "enabled", enabled));
    }

    @SuppressWarnings("unchecked")
    private String getKeycloakAdminToken() {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", "admin-cli");
        form.add("username", adminUsername);
        form.add("password", adminPassword);
        form.add("grant_type", "password");

        Map<String, Object> tokenResp = restClient.post()
                .uri(keycloakUrl + "/realms/master/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(Map.class);
        return (String) tokenResp.get("access_token");
    }

    @SuppressWarnings("unchecked")
    private String getPrestationClientUuid(String adminToken) {
        List<Map<String, Object>> clients = restClient.get()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/clients?clientId=prestation")
                .header("Authorization", "Bearer " + adminToken)
                .retrieve()
                .body(List.class);
        return (String) clients.get(0).get("id");
    }

    private final KeycloakUserService keycloakUserService;

    @Operation(description = "Récupère la liste des utilisateurs du realm Keycloak avec leurs rôles")
    @GetMapping("/users")
    public ResponseEntity<List<KeycloakUserDTO>> getUsers(
            @RequestParam(required = false) String role) {
        List<KeycloakUserDTO> users = (role != null && !role.isBlank())
                ? keycloakUserService.listUsersByRole(role)
                : keycloakUserService.listUsers();
        return ResponseEntity.ok(users);
    }


}
