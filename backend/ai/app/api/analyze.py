from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
import asyncio
import logging
from app.services.clip_service import clip_service
from app.services.gpt_service import gpt_service

router = APIRouter()
logger = logging.getLogger(__name__)

# Request DTO
class AnalyzeRequest(BaseModel):
    url: HttpUrl

# Response DTO
class AnalyzeResponse(BaseModel):
    category: str
    title: str
    content: str
    confidence: float = 0.0 # CLIP score (Optional)

@router.post("/assist", response_model=AnalyzeResponse)
async def analyze_media(request: AnalyzeRequest):
    """
    [AI Orchestrator]
    이미지 URL을 받아서 
    1. CLIP -> 카테고리 분류 (Local)
    2. GPT -> 판매글 초안 작성 (Remote)
    을 **병렬(Parallel)**로 수행합니다.
    """
    image_url = str(request.url)
    logger.info(f"🤖 AI 분석 요청 수신: {image_url}")
    start_time = asyncio.get_event_loop().time()

    try:
        # [Optimization]
        # 기존: CLIP(Category)와 GPT(RAG)가 각각 이미지를 다운로드하고 CLIP을 연산 -> 중복 발생 & Main Thread Blocking
        # 개선: 이미지를 한 번만 다운로드/연산하여 임베딩을 생성하고, 이를 두 서비스에 공유
        
        # 1. Embedding Generation (CPU/Network Intensive) -> Run in Thread
        embedding = await asyncio.to_thread(clip_service.get_image_embedding, image_url)
        
        if embedding is None:
             raise Exception("이미지 처리 실패")

        # 2. Parallel/Sequential Execution using Embedding
        # Category Prediction (Fast, Memory-based)
        category, confidence = clip_service.predict_category_from_embedding(embedding)
        
        # GPT Draft Generation (Needs Embedding for RAG)
        # embedding을 넘겨주어 내부에서 다시 CLIP을 돌리지 않도록 함
        draft = await gpt_service.generate_draft(image_url, image_embedding=embedding)

        return AnalyzeResponse(
            category=category,
            title=draft.get("title", ""),
            content=draft.get("content", ""),
            confidence=confidence
        )

    except Exception as e:
        logger.error(f"🔥 AI Orchestration Error: {e}")
        raise HTTPException(status_code=500, detail="AI 분석 중 오류가 발생했습니다.")
        
    finally:
        end_time = asyncio.get_event_loop().time()
        logger.info(f"⏱️ Total Analysis Time: {end_time - start_time:.4f}s")
