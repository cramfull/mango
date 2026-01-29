from openai import AsyncOpenAI
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class GPTService:
    def __init__(self):
        # [GMS Integration] 
        # OpenAI SDK가 GMS를 통과하도록 Base URL과 API Key 수정
        # GMS_BASE_URL: https://gms.ssafy.io/gmsapi/  <-- Trailing Slash 포함 가정
        gms_openai_base = f"{settings.GMS_BASE_URL}api.openai.com/v1"
        
        logger.info(f"🔌 GMS 연결 설정: {gms_openai_base}")
        
        self.client = AsyncOpenAI(
            api_key=settings.GMS_API_KEY,
            base_url=gms_openai_base
        )

    async def generate_draft(self, image_url: str) -> dict:
        """
        이미지를 보고 판매글 제목과 내용을 생성
        Returns: {"title": "...", "content": "..."}
        """
        prompt = """
        너는 중고거래 판매글을 아주 잘 쓰는 전문 마케터야.
        이 사진의 물건을 보고, 사람들의 이목을 끌 수 있는 '제목'과 '본문'을 작성해줘.
        
        조건:
        1. 제목은 20자 이내로 간결하고 매력적으로 이모지 하나정도 포함해서.
        2. 본문은 제품의 상태, 특징, 장점을 포함하여 3~4문장으로 정중하고 친절하게.
        3. 응답 형식은 JSON으로: {"title": "...", "content": "..."}
        4. 거짓 정보를 지어내지 말고, 사진에 보이는 대로만 묘사해.
        """

        try:
            logger.info("🧠 GPT-4o-mini (via GMS) 생성 요청 시작")
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini", # 가성비 최강 모델 (Multimodal 지원)
                messages=[
                    {
                        "role": "system", 
                        "content": "당신은 도움이 되는 중고거래 AI 어시스턴트입니다."
                    },
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": image_url,
                                    "detail": "low" # 비용 절약을 위해 Low Detail
                                },
                            },
                        ],
                    }
                ],
                response_format={"type": "json_object"}, 
                max_tokens=500
            )
            
            content = response.choices[0].message.content
            import json
            result = json.loads(content)
            
            logger.info("✅ GPT 생성 완료")
            return result

        except Exception as e:
            logger.error(f"⚠️ GPT Generation Failed: {e}")
            return {
                "title": "판매 물품",
                "content": "AI 분석 서버 연결 문제로 자동 완성을 실패했습니다. 직접 작성해주세요."
            }

gpt_service = GPTService()
