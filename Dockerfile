# syntax=docker/dockerfile:1

# Build from the repository root:
#   docker build -t competition-hub-backend .
#
# The root .env file is runtime configuration and is deliberately NOT copied
# into this image. Supply it when starting a container:
#   docker run --env-file .env -p 9090:9090 competition-hub-backend
#
# To persist uploaded verification documents, also mount the configured path:
#   docker run --env-file .env -p 9090:9090 \
#     -v competition-hub-documents:/var/lib/competition-hub/private-documents \
#     competition-hub-backend

# Debian-based Maven + Eclipse Temurin is more broadly compatible than the
# Alpine variant, especially on hosts where native dependency handling fails.
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /workspace

# Build directly instead of running dependency:go-offline first. Some Maven
# plugins do not resolve cleanly during go-offline even though package succeeds.
COPY pom.xml ./
COPY src ./src
RUN mvn --batch-mode --no-transfer-progress -DskipTests package

FROM eclipse-temurin:17-jre-jammy AS runtime

RUN groupadd --system competitionhub \
    && useradd --system --gid competitionhub --home-dir /app --shell /usr/sbin/nologin competitionhub \
    && mkdir -p /app /var/lib/competition-hub/private-documents \
    && chown -R competitionhub:competitionhub /app /var/lib/competition-hub

WORKDIR /app

COPY --from=build --chown=competitionhub:competitionhub \
    /workspace/target/competition-hub-0.0.1-SNAPSHOT.jar ./application.jar

USER competitionhub

# All other backend settings (database, JWT, mail, frontend URL, and so on)
# are read at runtime from the file passed through `docker run --env-file`.
ENV PRIVATE_DOCUMENTS_ROOT=/var/lib/competition-hub/private-documents

EXPOSE 9090

ENTRYPOINT ["java", "-jar", "/app/application.jar"]
