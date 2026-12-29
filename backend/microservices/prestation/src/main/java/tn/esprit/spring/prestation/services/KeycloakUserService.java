package tn.esprit.spring.prestation.services;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import tn.esprit.spring.prestation.dto.KeycloakUserDTO;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class KeycloakUserService {

    private static final ParameterizedTypeReference<List<Map<String, Object>>> MAP_LIST_TYPE =
            new ParameterizedTypeReference<>() {};

    private static final ParameterizedTypeReference<Map<String, Object>> MAP_TYPE =
            new ParameterizedTypeReference<>() {};

    private final RestClient restClient = RestClient.create();

    @Value("${keycloak.auth-server-url:http://localhost:8180}")
    private String keycloakUrl;

    @Value("${keycloak.realm:9arrabi_Realm}")
    private String realm;

    @Value("${keycloak.admin-username:admin}")
    private String adminUsername;

    @Value("${keycloak.admin-password:admin}")
    private String adminPassword;

    public List<KeycloakUserDTO> listUsers() {
        String adminToken = getAdminToken();
        String clientUuid = getPrestationClientUuid(adminToken);

        List<Map<String, Object>> kcUsers = restClient.get()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/users?briefRepresentation=false")
                .header("Authorization", "Bearer " + adminToken)
                .retrieve()
                .body(MAP_LIST_TYPE);

        if (kcUsers == null || kcUsers.isEmpty()) {
            return List.of();
        }

        List<KeycloakUserDTO> users = new ArrayList<>(kcUsers.size());
        for (Map<String, Object> u : kcUsers) {
            users.add(mapToDto(u, adminToken, clientUuid));
        }
        return users;
    }

    public List<KeycloakUserDTO> listUsersByRole(String roleName) {
        String normalizedRole = roleName == null ? "" : roleName.trim().toLowerCase();
        return listUsers().stream()
                .filter(user -> user.roles().stream().anyMatch(r -> r.equalsIgnoreCase(normalizedRole)))
                .toList();
    }

    private KeycloakUserDTO mapToDto(Map<String, Object> u, String adminToken, String clientUuid) {
        String id = stringValue(u.get("id"));
        String username = stringValue(u.get("username"));
        String prenom = stringValue(u.get("firstName"));
        String nom = stringValue(u.get("lastName"));
        String email = u.get("email") != null ? u.get("email").toString() : "-";
        boolean enabled = Boolean.TRUE.equals(u.get("enabled"));
        String telephone = extractTelephone(u.get("attributes"));
        List<String> roles = id.isBlank() ? List.of() : getClientRoles(id, adminToken, clientUuid);

        return new KeycloakUserDTO(id, username, nom, prenom, telephone, email, roles, enabled);
    }

    private List<String> getClientRoles(String userId, String adminToken, String clientUuid) {
        List<Map<String, Object>> clientRoles = restClient.get()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/users/" + userId
                        + "/role-mappings/clients/" + clientUuid)
                .header("Authorization", "Bearer " + adminToken)
                .retrieve()
                .body(MAP_LIST_TYPE);

        if (clientRoles == null || clientRoles.isEmpty()) {
            return List.of();
        }

        return clientRoles.stream()
                .map(r -> r.get("name"))
                .filter(Objects::nonNull)
                .map(Object::toString)
                .toList();
    }

    private String extractTelephone(Object attributesObj) {
        if (!(attributesObj instanceof Map<?, ?> attrs)) {
            return "-";
        }
        Object telsObj = attrs.get("telephone");
        if (!(telsObj instanceof List<?> tels) || tels.isEmpty() || tels.get(0) == null) {
            return "-";
        }
        String tel = tels.get(0).toString().trim();
        return tel.isEmpty() ? "-" : tel;
    }

    private String getAdminToken() {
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
                .body(MAP_TYPE);

        return tokenResp != null ? stringValue(tokenResp.get("access_token")) : "";
    }

    private String getPrestationClientUuid(String adminToken) {
        List<Map<String, Object>> clients = restClient.get()
                .uri(keycloakUrl + "/admin/realms/" + realm + "/clients?clientId=prestation")
                .header("Authorization", "Bearer " + adminToken)
                .retrieve()
                .body(MAP_LIST_TYPE);

        if (clients == null || clients.isEmpty()) {
            throw new IllegalStateException("Client Keycloak 'prestation' introuvable dans le realm " + realm);
        }
        return stringValue(clients.get(0).get("id"));
    }

    private String stringValue(Object value) {
        return value != null ? value.toString() : "";
    }
}