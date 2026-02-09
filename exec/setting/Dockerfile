# 1단계: 빌드 (Builder)
FROM bellsoft/liberica-openjdk-alpine:17 AS builder

# 실행 권한 관련 에러 방지를 위해 필요할 수 있는 패키지 설치
RUN apk add --no-cache bash

WORKDIR /app

# Gradle 래퍼와 설정 파일들을 먼저 복사 (캐싱 활용)
COPY gradlew .
COPY gradle gradle
COPY build.gradle settings.gradle ./

# 프로젝트 전체 소스 복사
COPY . .

# gradlew에 실행 권한 부여 및 빌드 (테스트 제외)
RUN chmod +x ./gradlew && ./gradlew clean build -x test

# 2단계: 실행 (Runner)
FROM bellsoft/liberica-openjdk-alpine:17

WORKDIR /app

# 빌드 단계에서 생성된 jar 파일만 복사 (이미지 경량화)
COPY --from=builder /app/build/libs/*-SNAPSHOT.jar app.jar

# 각 서비스에 맞는 포트 노출
# gateway - 8080
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]