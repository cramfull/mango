# app/core/config.py
import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    # .env 파일에서 읽어올 항목들 (기본값 설정 가능)
    
    # [APP CONFIG]
    APP_NAME: str = "AI"
    PORT: int = 8000
    DEBUG: bool = True
    # 모드 설정 (tunnel / local)
    AI_MODE: str = "local"
    HOST_LOCAL: str = "localhost"
    HOST_TUNNEL: str = "172.17.0.1"

    @property
    def HOST(self) -> str:
        if self.AI_MODE == "tunnel":
            return self.HOST_TUNNEL
        return self.HOST_LOCAL
    # [AI & LLM]
    # GMS 공통 주소
    GMS_BASE_URL: str
    
    GMS_API_KEY: str
    
    # [MSA - EUREKA]
    EUREKA_SERVER: str = "http://localhost:8761/eureka"
    
    # [DATABASE]
    CHROMA_DB_PATH: str = "./chroma_data"

    # Pydantic 설정: .env 파일을 읽어오도록 지정
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        extra="ignore" # .env에 선언되지 않은 변수가 있어도 무시
    )

# 전역에서 사용할 settings 객체 생성
settings = Settings()