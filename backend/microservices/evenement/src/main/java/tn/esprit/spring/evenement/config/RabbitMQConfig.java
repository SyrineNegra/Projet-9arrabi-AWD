package tn.esprit.spring.evenement.config;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;


@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "evenement.exchange";


    public static final String ROUTING_KEY_CREEE = "participation.creee";
    public static final String ROUTING_KEY_ANNULEE = "participation.annulee";

    @Bean
    public TopicExchange evenementExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }


    @Bean
    public MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}