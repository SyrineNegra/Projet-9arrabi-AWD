# Microservice Notification

Consommateur RabbitMQ du projet 9arrabi. Il reçoit les messages publiés par le microservice
**evenement** quand une participation est créée ou annulée, et affiche une notification dans la console.

- Port : `8087`
- Nom Eureka : `notification`
- Exchange : `evenement.exchange` (topic)
- Queue : `notification.participation.queue` (durable)
- Clé de routage écoutée : `participation.*` (`participation.creee`, `participation.annulee`)

## Démarrage

1. RabbitMQ : `docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:4-management`
2. Eureka
3. Notification (déclare la queue) : `.\mvnw.cmd spring-boot:run`
4. Evenement
