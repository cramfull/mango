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

    try:
        # 비동기 병렬 처리
        # clip_service.predict_category는 blocking I/O (requests, model)가 있을 수 있으므로 
        # run_in_executor로 별도 스레드에서 돌리는 것이 정석이나, 
        # 여기서는 CLIP 연산이 매우 짧고, requests가 껴있으므로 간단히 비동기 래핑 혹은 동기 호출을 감수.
        # 하지만 GPT가 비동기이므로 전체 응답 시간은 MAX(CLIP, GPT)가 됨.
        
        # CLIP은 CPU 연산(PyTorch)이므로 이벤트 루프를 막지 않기 위해 to_thread 사용 권장
        task_clip = asyncio.to_thread(clip_service.predict_category, image_url)
        task_gpt = gpt_service.generate_draft(image_url)

        # 두 작업 동시에 시작 및 대기
        # task_clip 결과: (category, confidence)
        # task_gpt 결과: {"title": "...", "content": "..."}
        (category, confidence), draft = await asyncio.gather(task_clip, task_gpt)

        return AnalyzeResponse(
            category=category,
            title=draft.get("title", ""),
            content=draft.get("content", ""),
            confidence=confidence
        )

    except Exception as e:
        logger.error(f"🔥 AI Orchestration Error: {e}")
        raise HTTPException(status_code=500, detail="AI 분석 중 오류가 발생했습니다.")
