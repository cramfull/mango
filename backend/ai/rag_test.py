
import asyncio
import logging
from app.services.gpt_service import gpt_service

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("rag_test")

async def test_rag_generation():
    # 테스트용 이미지 (당근마켓 등에서 수집된 실제 이미지 예시)
    # 아까 86.8도 매물 (젠틀몬스터 선글라스)와 유사한 패션 잡화 이미지를 사용해보면 좋음
    # 혹은 완전히 다른 이미지를 넣어서 유사한 걸 잘 찾는지 확인
    test_image_url = "https://img.kr.gcp-karroter.net/origin/article/202601/6de1308d6d6f050eebc5b17252953ce0aa133b702134785e53ce20feec223cf1_0.webp?f=webp&q=95&s=1200x630&t=cover"
    
    logger.info(f"🧪 Testing RAG Generation with image: {test_image_url}")

    # 1. 유사 스타일 검색 테스트
    logger.info("---| Step 1: Retrieving Similar Styles |---")
    similar_items = gpt_service.get_similar_styles(test_image_url, k=1)
    
    if similar_items:
        ref = similar_items[0]
        logger.info(f"✅ Found Reference: {ref.get('title')}")
        logger.info(f"   - Manner Temp: {ref.get('manner_temp')}°C")
        logger.info(f"   - Content Preview: {ref.get('content')[:50]}...")
    else:
        logger.warning("❌ No similar styles found. (Check ChromaDB persistence)")

    # 2. GPT 생성 테스트
    logger.info("\n---| Step 2: Generating Draft with RAG |---")
    result = await gpt_service.generate_draft(test_image_url)
    
    logger.info("📝 Generated Draft:")
    logger.info(f"   - Title: {result.get('title')}")
    logger.info(f"   - Content: {result.get('content')}")

if __name__ == "__main__":
    asyncio.run(test_rag_generation())
