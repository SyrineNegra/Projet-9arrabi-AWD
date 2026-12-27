FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
COPY . .
RUN chmod +x mvnw && ./mvnw -DskipTests clean package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/localisation-0.0.1-SNAPSHOT.jar localisation.jar
EXPOSE 8091
ENTRYPOINT ["java", "-jar", "localisation.jar"]