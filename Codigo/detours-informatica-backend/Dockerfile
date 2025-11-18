FROM maven:3.9.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copia apenas o pom primeiro para aproveitar cache de dependências
COPY pom.xml .
RUN mvn -q dependency:go-offline

# Agora copia o código-fonte e empacota a aplicação
COPY src ./src
RUN mvn -q clean package -DskipTests

FROM eclipse-temurin:21-jre

WORKDIR /app

# Copia o JAR gerado no estágio de build
COPY --from=build /app/target/dev-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENV JAVA_OPTS=""

# Render define a variável de ambiente PORT. Usamos ela se existir.
CMD ["sh", "-c", "java $JAVA_OPTS -jar app.jar --server.port=${PORT:-8080}"]


