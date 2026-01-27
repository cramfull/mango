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

# 1. FFmpeg 설치
RUN apk add --no-cache ffmpeg

# 2. 임시 파일 저장 디렉토리 생성
# 리눅스는 폴더가 없으면 에러가 날 수 있으므로 미리 생성합니다.
RUN mkdir -p /app/temp/media

WORKDIR /app

COPY --from=builder /app/build/libs/*-SNAPSHOT.jar app.jar

EXPOSE 8083

# 3. 실행 시 'prod' 프로필 활성화
# -Dspring.profiles.active=prod 옵션을 추가합니다.
ENTRYPOINT ["java", "-Dspring.profiles.active=prod", "-jar", "app.jar"]