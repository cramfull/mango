import uvicorn
from fastapi import FastAPI
from contextlib import asynccontextmanager
from py_eureka_client import eureka_client
from app.core.config import settings
from app.api import endpoints
from app.api import analyze
from app.services.clip_service import clip_service
import logging

@asynccontextmanager
async def lifespan(app: FastAPI):
    # [Startup] 서버가 시작될 때 실행
    logging.info("🚀 파이썬 AI 서버 시작 및 유레카 등록 시도")
    try:
        # 1. Eureka Registration
        await eureka_client.init_async(
            eureka_server=settings.EUREKA_SERVER,
            app_name=settings.APP_NAME,
            instance_port=settings.PORT,
            instance_host=settings.INSTANCE_HOST
        )
        logging.info(f"✅ 유레카 등록 완료: {settings.APP_NAME}")
        
        # 2. Load CLIP Model (Level 3 Optimization)
        clip_service.load_model()
        
    except Exception as e:
        logging.error(f"❌ Startup 실패: {e}")

    yield # --- 서버가 돌아가는 지점 ---

    # [Shutdown] 서버가 종료될 때 실행
    logging.info("🛑 서버 종료 및 유레카 등록 해제")
    await eureka_client.stop_async()

# FastAPI 인스턴스 생성 시 lifespan 매개변수 전달
app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    lifespan=lifespan
)

# 라우터 등록
app.include_router(endpoints.router, prefix="/api/v1/ai", tags=["추천 서비스"])
app.include_router(analyze.router, prefix="/api/v1/ai", tags=["초안 작성 & 카테고리 분류"])

@app.get("/health")
def health_check():
    return {"status": "UP", "app_name": settings.APP_NAME}

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app", 
        host="0.0.0.0", 
        port=settings.PORT, 
        reload=settings.DEBUG
    )