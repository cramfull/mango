from openai import AsyncOpenAI
from app.core.config import settings
import logging
import json
from app.services.clip_service import ClipService
from app.db.chromadb import get_chroma_client

logger = logging.getLogger(__name__)

class GPTService:
    def __init__(self):
        # [GMS Integration] 
        gms_openai_base = f"{settings.GMS_BASE_URL}api.openai.com/v1"
        
        logger.info(f"🔌 GMS 연결 설정: {gms_openai_base}")
        
        self.client = AsyncOpenAI(
            api_key=settings.GMS_API_KEY,
            base_url=gms_openai_base
        )
        
        # [RAG Components]
        self.clip_service = ClipService()
        self.chroma_client = get_chroma_client()
        # RAG용 컬렉션 가져오기 (없으면 생성)
        try:
            self.style_collection = self.chroma_client.get_or_create_collection(name="mango_styles")
        except Exception as e:
            logger.error(f"❌ Failed to load mango_styles collection: {e}")
            self.style_collection = None

    def get_similar_styles(self, image_url: str, k: int = 3, image_embedding: list = None) -> list:
        """
        입력 이미지와 가장 유사한 스타일(분위기)의 판매글을 DB에서 검색
        image_embedding이 제공되면 CLIP 연산을 생략하고 바로 검색합니다.
        """
        if not self.style_collection:
            return []
            
        try:
            # 1. 이미지 임베딩 생성 (Local CLIP) - 임베딩이 없으면 생성
            if image_embedding is None:
                embedding_tensor = self.clip_service.get_image_embedding(image_url)
                if embedding_tensor is None:
                    return []
                query_embedding = embedding_tensor[0].tolist()
            else:
                # 이미 리스트 형태 혹은 텐서 형태로 들어옴
                if hasattr(image_embedding, 'tolist'):
                     query_embedding = image_embedding[0].tolist()
                elif isinstance(image_embedding, list):
                     # 이미 리스트라면 (만약 2차원이면 [0] 꺼내야 함, 1차원이면 그대로)
                     # ClipService.get_image_embedding은 [1, 512] Tensor를 반환함.
                     # 외부에서 .tolist() 해서 넘겨줬다면 [[...]] 형태일 것임.
                     if len(image_embedding) == 1 and isinstance(image_embedding[0], list):
                         query_embedding = image_embedding[0]
                     else:
                         query_embedding = image_embedding
                else: 
                     # Tensor인 경우
                     query_embedding = image_embedding[0].tolist()
            
            # 2. ChromaDB 검색 (Cosine Similarity)
            results = self.style_collection.query(
                query_embeddings=[query_embedding],
                n_results=k
            )
            
            # 3. 결과 파싱
            if results and results['metadatas']:
                # results['metadatas'][0]은 검색된 k개의 아이템 리스트
                return results['metadatas'][0]
            return []
            
        except Exception as e:
            logger.error(f"⚠️ Style Retrieval Failed: {e}")
            return []

    async def generate_draft(self, image_url: str, image_embedding: list = None) -> dict:
        """
        이미지를 보고 판매글 제목과 내용을 생성 (RAG 적용)
        Returns: {"title": "...", "content": "..."}
        """
        # [RAG] 유사 스타일 검색 (Few-shot Learning, k=3)
        # embedding이 있으면 재사용하여 속도 향상 (3.25s -> 1.5s 예상)
        similar_items = self.get_similar_styles(image_url, k=3, image_embedding=image_embedding)
        
        style_guide = ""
        if similar_items:
            logger.info(f"🎨 Reference Patterns Found: {len(similar_items)} items")
            style_guide = "[스타일 참고 - 이 말투와 형식을 벤치마킹해]\n"
            
            for i, ref in enumerate(similar_items):
                manner = ref.get('manner_temp', 36.5)
                title = ref.get('title', '제목없음')
                content = ref.get('content', '내용없음')
                
                style_guide += f"""
                [참고 {i+1}] (매너온도 {manner}°C)
                - 제목: "{title}"
                - 본문: "{content}"
                """
            
            style_guide += """
            \n주의: 위 내용들은 '말투'와 '구조'만 참고하고, 실제 내용은 아래 사진 속 물건에 맞춰서 작성해.
            '최고의 선택', '특가' 같은 쇼핑몰 멘트 절대 쓰지 마. 이웃 간의 대화처럼 담백하게 써.
            """
        else:
            logger.info("ℹ️ No reference style found. Using default style.")

        prompt = f"""
        너는 당근마켓에서 매너온도 99.9도인 신뢰받는 개인 판매자야.
        전문 업자나 마케터처럼 보이면 절대 안 돼. 
        사진 속 물건을 보고, 이웃에게 정보를 전달하는 느낌으로 '제목'과 '본문'을 작성해.
        
        {style_guide}
        
        [작성 조건 - 엄격 준수]
        1. **제목**: "제품명 + 상태 + 판매합니다" 또는 "판매" 로 끝나게. (예: "아이폰14 프로맥스 256G S급 판매합니다")
        2. **본문**: 
           - **문체**: 무조건 **"~합니다", "~습니다", "~했습니다"** 체로 끝낼 것. ("~음", "~함", "~해요" 금지)
           - **내용**: 팩트 위주로 서술.
             * 상태: (사진 기반 추론) "기스 없이 깨끗합니다", "사용감 있습니다" 
             * 기간: "구매한 지 1년 되었습니다", "보관만 했습니다"
             * 사유: "이사로 인해 정리합니다", "잘 사용하지 않아 판매합니다"
             * 구성: "박스 포함 풀박스입니다", "단품입니다"
        3. **금지어**: "최고의", "완벽한", "강추", "문의주세요", "기회" (마케팅 용어 절대 사용 금지)
        4. 응답 형식: JSON {{"title": "...", "content": "..."}}
        """

        try:
            logger.info("🧠 GPT-4o-mini (via GMS) 생성 요청 시작")
            import time
            gpt_start = time.time()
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
            gpt_end = time.time()
            logger.info(f"✅ GPT 생성 완료 (소요시간: {gpt_end - gpt_start:.4f}s)")
            
            content = response.choices[0].message.content
            result = json.loads(content)
            return result

        except Exception as e:
            logger.error(f"⚠️ GPT Generation Failed: {e}")
            return {
                "title": "판매 물품",
                "content": "AI 분석 서버 연결 문제로 자동 완성을 실패했습니다. 직접 작성해주세요."
            }

gpt_service = GPTService()
