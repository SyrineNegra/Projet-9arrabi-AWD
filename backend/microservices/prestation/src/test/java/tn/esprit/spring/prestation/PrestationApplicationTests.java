package tn.esprit.spring.prestation;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.prestation.entities.Devis;
import tn.esprit.spring.prestation.services.IDevisService;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class PrestationApplicationTests {

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Autowired
    private IDevisService devisService;

    @Test
    void contextLoads() {
    }

    @Test
    void addDevisRejectsZeroOrNegativePrice() {
        Devis d = new Devis();
        d.setPrixPropose(0.0);
        d.setDescription("Test");
        assertThrows(ResponseStatusException.class, () -> devisService.addDevis(d));
    }

    @Test
    void addDevisRejectsPastDate() {
        Devis d = new Devis();
        d.setPrixPropose(50.0);
        d.setDescription("Test");
        d.setDureeEstimee(LocalDate.now().minusDays(1));
        assertThrows(ResponseStatusException.class, () -> devisService.addDevis(d));
    }

    @Test
    void getStatsPrestataireReturnsZeroForUnknownUser() {
        IDevisService.PrestataireStatsDTO stats = devisService.getStatsPrestataire("__unknown_prestataire__");
        assertEquals(0, stats.nbPrestations());
        assertEquals(0.0, stats.chiffreAffairesTotal());
        assertEquals(0.0, stats.tauxAcceptation());
    }
}
