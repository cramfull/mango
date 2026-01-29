import os
import logging
from openai import OpenAI
from tenacity import retry, stop_after_attempt, wait_exponential
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmbeddingService:
    def __init__(self):
        api_key = settings.GMS_API_KEY
        openai_proxy_url = f"{settings.GMS_BASE_URL.rstrip('/')}/api.openai.com/v1"
        
        if not api_key:
            raise ValueError("GMS KEY가 설정되지 않았습니다!")
        
        self.client = OpenAI(
            api_key=api_key,
            base_url=openai_proxy_url
        )
          

        self.model = "text-embedding-3-small" 
        logger.info(f"✅ GMS 기반 Embedding Service 연결 (URL: {openai_proxy_url})")
    # ---------------------------------------------------------
    # 재시도 로직 설정
    # - stop: 최대 3번 시도 후 종료
    # - wait: 시도 간격을 1초부터 시작해 2배씩 늘리며 최대 10초까지 대기 (Exponential Backoff)
    # - before_sleep: 다시 시도하기 직전에 로그를 남김
    # ---------------------------------------------------------
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=10),
        before_sleep=lambda retry_state: logger.warning(
            f"⏳ 임베딩 생성 실패로 인해 다시 시도 중... (시도 횟수: {retry_state.attempt_number})"
        )
    )
    def get_embedding(self, text: str) -> list[float]:
        """
        주어진 텍스트를 OpenAI API로 보내 벡터(숫자 배열)로 변환합니다.
        """
        # 입력된 텍스트가 비어있으면 불필요한 API 호출 방지
        if not text or not text.strip():
            logger.warning("⚠️ 경고: 빈 텍스트가 임베딩 요청으로 들어왔습니다.")
            return [0.0] * 1536 

        try:
            # 텍스트 정제 (줄바꿈 제거)
            clean_text = text.replace("\n", " ")

            # OpenAI API 호출
            response = self.client.embeddings.create(
                input=[clean_text],
                model=self.model
            )
            # logger.info("Successfully generated embedding.")
            
            return response.data[0].embedding
            
        except Exception as e:
            # 에러 발생 시 로그를 남기고 raise 하여 @retry가 가로채게 합니다.
            logger.error(f"🚨 OpenAI 임베딩 생성 중 최종 오류 발생: {e}")
            raise e

# ==========================================
# 싱글톤 인스턴스 생성 및 초기화 에러 핸들링
# ==========================================
try:
    embedding_service = EmbeddingService()
except Exception as e:
    logger.critical(f"❌ 임베딩 서비스 시작 불가: {e}")
    raise e