FROM eclipse-temurin:17
EXPOSE 8084
ADD target/promotion-0.0.1-SNAPSHOT.jar promotion.jar
ENTRYPOINT ["java", "-jar", "promotion.jar"]