package tn.esprit.spring.notification.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// Configuration RabbitMQ côté CONSOMMATEUR.
// Le consommateur déclare la Queue et la relie (binding) à l'Exchange du producteur.
@Configuration
public class RabbitMQConfig {

    // Doit être identique au nom utilisé par le producteur (microservice evenement)
    public static final String EXCHANGE = "evenement.exchange";

    // Queue propre au microservice notification
    public static final String QUEUE = "notification.participation.queue";

    // Motif de routage : reçoit participation.creee ET participation.annulee
    public static final String ROUTING_PATTERN = "participation.*";

    @Bean
    public TopicExchange evenementExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    // durable = true : la queue survit au redémarrage de RabbitMQ
    @Bean
    public Queue notificationQueue() {
        return new Queue(QUEUE, true);
    }

    // Binding : "les messages de l'exchange dont la clé correspond à participation.* vont dans cette queue"
    @Bean
    public Binding binding(Queue notificationQueue, TopicExchange evenementExchange) {
        return BindingBuilder.bind(notificationQueue).to(evenementExchange).with(ROUTING_PATTERN);
    }

    // Convertit le JSON reçu en objet Java (Jackson 3)
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
