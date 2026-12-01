package tn.esprit.spring.eureka;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class EurekaApplicationTests {

    @Test
    void applicationClassIsAvailable() {
        assertThat(EurekaApplication.class).isNotNull();
    }
}
