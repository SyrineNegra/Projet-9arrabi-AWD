package tn.esprit.spring.notification.consumer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import tn.esprit.spring.notification.config.RabbitMQConfig;
import tn.esprit.spring.notification.dto.ParticipationMessage;

// CONSOMMATEUR RabbitMQ : écoute la queue et traite chaque message reçu.
// Ici, la "notification" est affichée dans la console (comme dans l'atelier Job/Candidat).
@Service
public class ParticipationConsumer {

    private static final Logger log = LoggerFactory.getLogger(ParticipationConsumer.class);

    // @RabbitListener : cette méthode est appelée automatiquement à chaque message arrivé dans la queue.
    // Le paramètre est rempli par le JacksonJsonMessageConverter à partir du JSON.
    @RabbitListener(queues = RabbitMQConfig.QUEUE)
    public void recevoirNotification(ParticipationMessage message) {

        String utilisateur = message.username() != null ? message.username() : message.userId();

        if ("PARTICIPATION_ANNULEE".equals(message.type())) {
            log.info("===== NOUVELLE NOTIFICATION =====");
            log.info("L'utilisateur {} a annule sa participation a l'evenement \"{}\" (id {}).",
                    utilisateur, message.evenementTitre(), message.evenementId());
        } else {
            log.info("===== NOUVELLE NOTIFICATION =====");
            log.info("L'utilisateur {} participe a l'evenement \"{}\" (id {}). Statut : {}.",
                    utilisateur, message.evenementTitre(), message.evenementId(), message.statut());
        }
        log.info("Participation #{} - {}", message.participationId(), message.date());
    }
}
