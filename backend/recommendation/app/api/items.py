import logging
from fastapi import APIRouter, HTTPException
from app.schemas.item import ItemCreate, ItemType
from app.services.embedding import embedding_service
from app.db.chromadb import db_manager
from app.schemas.recommend import PersonalItemRequest, RecommendListResponse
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
    
@router.post("/personalized", response_model=RecommendListResponse)
async def get_personalized_recommendation(request: PersonalItemRequest):
    try:
        weights = {}
        target_ids = []

        # 1. 가중치 설정 (찜한 경매: 1.5 / 최근 본 목록: 1.0)
        for rid in request.auction_like_ids:
            doc_id = f"AUCTION_{rid}"
            target_ids.append(doc_id)
            weights[doc_id] = 1.5

        for rid in request.recent_board_ids:
            doc_id = f"BOARD_{rid}"
            target_ids.append(doc_id)
            weights[doc_id] = 1.0
        
        for rid in request.auction_recent_ids:
            doc_id = f"AUCTION_{rid}"
            target_ids.append(doc_id)
            weights[doc_id] = 1.0

        if not target_ids:
            # 기록 없는 유저는 최신 게시글 랭킹 반환
            results = db_manager.collection.peek(limit=request.limit)
            ids = [int(rid.split('_')[1]) for rid in results['ids'] if rid.startswith("BOARD")]
            return {"recommendIds": ids}

        # 2. 벡터 합성 (Weighted Average)
        data = db_manager.collection.get(ids=target_ids, include=['embeddings'])
        id_to_vec = dict(zip(data['ids'], data['embeddings']))
        
        if not id_to_vec:
            return {"recommendIds": []}

        vector_dim = len(data['embeddings'][0])
        weighted_vector = [0.0] * vector_dim
        total_weight = 0.0

        for doc_id, vector in id_to_vec.items():
            w = weights.get(doc_id, 1.0)
            for i in range(vector_dim):
                weighted_vector[i] += vector[i] * w
            total_weight += w

        final_user_vector = [v / total_weight for v in weighted_vector]

        # 3. 유사도 검색 및 필터링
        results = db_manager.query_items(query_vector=final_user_vector, limit=request.limit + 20)

        # 4. 결과에서 BOARD ID만 추출하여 반환 (RecommendListResponseDto 형식)
        seen_set = set(target_ids)
        board_recommend_ids = []
        
        for rid in results['ids'][0]:
            # 타입이 BOARD이고 내가 보지 않은 것들만 필터링
            if rid.startswith("BOARD") and rid not in seen_set:
                board_recommend_ids.append(int(rid.split('_')[1]))
            
            if len(board_recommend_ids) >= request.limit:
                break

        return {"recommendIds": board_recommend_ids}

    except Exception as e:
        logger.error(f"🚨 개인화 추천 엔진 에러: {e}")
        raise HTTPException(status_code=500, detail=str(e))