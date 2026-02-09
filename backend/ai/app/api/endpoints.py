import logging
from fastapi import APIRouter, HTTPException
from app.schemas.item import ItemCreate, ItemType
from app.services.embedding import embedding_service
from app.db.chromadb import db_manager
from app.schemas.recommend import PersonalItemRequest, RecommendListResponse
from app.services.recommend import recommend_service
from typing import List

# 로그 설정
logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/")
async def create_item(item: ItemCreate):
    try:
        logging.info("전송 받음")
        # 1. 지정된 필드만 사용하여 텍스트 조합
        prefix = f"[{item.sub_type.value}]" if item.type == ItemType.BOARD else "[AUCTION]"
        combined_text = f"{prefix} {item.category_name} {item.title} {item.content}"
        
        # 2. 임베딩 생성
        vector = embedding_service.get_embedding(combined_text)
        
        # 3. 고유 ID 및 메타데이터 구성 (지정된 필드만 포함)
        doc_id = f"{item.type.value}_{item.item_id}"
        metadata = {
            "original_id": item.item_id,
            "type": item.type.value,
            "sub_type": item.sub_type.value,
            "category": item.category_name,
            "title": item.title,
            "author_id": item.author_id or 0  # None 방지
        }
        
        # 4. 저장
        db_manager.save_item(doc_id, vector, metadata)
        
        return {"status": "success", "doc_id": doc_id}

    except Exception as e:
        logger.error(f"🚨 처리 중 에러: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    
@router.delete("/{item_type}/{item_id}")
async def delete_item(item_type: str, item_id: int):
    """
    게시글이나 경매가 삭제되었을 때 벡터 DB에서도 삭제
    """
    doc_id = f"{item_type}_{item_id}"
    try:
        db_manager.delete_item(doc_id)
        return {"status": "success", "message": f"{doc_id} 삭제 완료"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/peek")
async def peek_data():
    """DB에 저장된 데이터 상위 10개"""
    try:
        count = db_manager.collection.count()
        results = db_manager.collection.peek(limit=10)
        return {
            "total_count": count,
            "samples": results['metadatas']
        }
    except Exception as e:
        return {"error": str(e)}
    
@router.post("/recommend", response_model=RecommendListResponse)
async def get_personal_recommendations(request: PersonalItemRequest):
    """
    유저의 활동 데이터를 받아 개인화된 추천 리스트를 반환합니다.
    """
    try:
        logger.info(f"추천 요청 수신 - 유저 활동 기반 (Count: {request.count})")
        
        # 아까 만든 서비스의 핵심 로직 호출
        recommendations = recommend_service.get_recommendations(request)
        
        return RecommendListResponse(recommendItemList=recommendations)
    except Exception as e:
        logger.error(f"Recommendation Error: {str(e)}")
        raise HTTPException(status_code=500, detail="추천 생성 실패")

@router.delete("/{item_type}")
async def delete_items_bulk(item_type: str, item_ids: List[int]):
    try:
        # ["AUCTION_1", "AUCTION_2"] 형태로 변환
        doc_ids = [f"{item_type.upper()}_{i}" for i in item_ids]
        db_manager.collection.delete(ids=doc_ids)
        logger.info(f"🗑️ ChromaDB 벌크 삭제 완료: {len(doc_ids)}건")
        return {"status": "success", "deleted_count": len(doc_ids)}
    except Exception as e:
        logger.error(f"🚨 벌크 삭제 중 오류: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))