import uvicorn
from fastapi import FastAPI
from contextlib import asynccontextmanager
from py_eureka_client import eureka_client
from app.core.config import settings
from app.api import items
import logging

@asynccontextmanager
async def lifespan(app: FastAPI):
    # [Startup] 서버가 시작될 때 실행
    logging.info("🚀 파이썬 AI 서버 시작 및 유레카 등록 시도")
    try:
        await eureka_client.init_async(
            eureka_server=settings.EUREKA_SERVER,
            app_name=settings.APP_NAME,
            instance_port=settings.PORT,
            # 이전에 논의한 연결 문제를 위해 instance_host 추가 권장
            instance_host=settings.HOST
        )
        logging.info(f"✅ 유레카 등록 완료: {settings.APP_NAME}")
    except Exception as e:
        logging.error(f"❌ 유레카 등록 실패: {e}")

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

app.include_router(items.router, prefix="/api/v1/items", tags=["아이템 관리"])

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