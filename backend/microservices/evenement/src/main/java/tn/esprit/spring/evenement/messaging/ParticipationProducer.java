package tn.esprit.spring.evenement.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import tn.esprit.spring.evenement.config.RabbitMQConfig;
import tn.esprit.spring.evenement.dto.ParticipationMessage;

@Service
public class ParticipationProducer {

    private static final Logger log = LoggerFactory.getLogger(ParticipationProducer.class);

    private final RabbitTemplate rabbitTemplate;

    public ParticipationProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publierParticipationCreee(ParticipationMessage message) {
        publier(RabbitMQConfig.ROUTING_KEY_CREEE, message);
    }

    public void publierParticipationAnnulee(ParticipationMessage message) {
        publier(RabbitMQConfig.ROUTING_KEY_ANNULEE, message);
    }

    private void publier(String routingKey, ParticipationMessage message) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, routingKey, message);

            log.info("Message publie dans RabbitMQ [{}] : {}", routingKey, message);
        } catch (AmqpException e) {

            log.warn("Impossible de publier le message [{}] : {}", routingKey, e.getMessage());
        }
    }
}