import logging
import numpy as np
from typing import List
from app.services.embedding import embedding_service
from app.db.chromadb import db_manager
from app.schemas.item import ItemCreate, ItemType
from app.schemas.recommend import PersonalItemRequest, RecommendItemResponse

# 로그 설정
logger = logging.getLogger(__name__)

class RecommendService:
    def process_and_save(self, item: ItemCreate):
        # 텍스트 정제
        prefix = f"[{item.sub_type.value}]" if item.type == ItemType.BOARD else "[AUCTION]"
        clean_text = f"{prefix} {item.category_name} {item.title} {item.content}"
        
        # 벡터화 및 ID 생성
        vector = embedding_service.get_embedding(clean_text)
        doc_id = f"{item.type.value}_{item.item_id}"
        
        # 메타데이터 (요청하신 필드 위주)
        metadata = {
            "original_id": item.item_id,
            "type": item.type.value,
            "sub_type": item.sub_type.value,
            "category": item.category_name,
            "title": item.title,
            "author_id": item.author_id or 0
        }
        
        db_manager.save_item(doc_id, vector, metadata)
        return doc_id

    def get_recommendations(self, request: PersonalItemRequest) -> List[RecommendItemResponse]:
    # 1. 취향 벡터 계산 (최근 본 게시글 + 경매)
        combined_ids = [f"BOARD_{id}" for id in request.recentBoardIds] + \
                    [f"AUCTION_{id}" for id in request.auctionRecentIds]
        
        logger.info(f"🔎 검색 기준 아이템 IDs: {combined_ids}")
        user_vector = self._calculate_user_vector(combined_ids)

        # 2. 필터 목록 생성 (int 타입 강제)
        exclude_ids = [int(i) for i in request.excludeBoardIds + request.excludeAuctionIds]
        logger.info(f"🚫 제외 목록 개수: {len(exclude_ids)}개")

        # 3. [핵심 수정] ChromaDB $nin 에러 방지용 조건부 where 절 생성
        # 빈 리스트일 경우 where 자체를 None으로 넘겨 전체 검색을 수행합니다.
        where_clause = None
        if exclude_ids:
            where_clause = {
                "original_id": {
                    "$nin": exclude_ids
                }
            }

        try:
            # 4. DB 쿼리 실행
            search_results = db_manager.collection.query(
                query_embeddings=[user_vector],
                n_results=request.count,
                where=where_clause,
                include=["metadatas"]
            )

            # 5. 결과 검증 및 데이터 가공
            metadatas = search_results.get('metadatas', [[]])[0]
            logger.info(f"✅ DB 검색 결과 개수: {len(metadatas)}개")

            # 6. 결과가 아예 없을 때의 방어 로직 (데이터가 적은 초기 단계 대비)
            # 6. 결과 개수 부족 시 채우기 로직 (0개인 경우 포함)
            if len(metadatas) < request.count:
                needed = request.count - len(metadatas)
                logger.warning(f"⚠️ 검색 결과 부족 ({len(metadatas)}/{request.count}). {needed}개를 필터 없이 추가로 반환합니다.")
                
                # 이미 조회된 ID는 제외하여 중복 방지
                current_ids = [int(m['original_id']) for m in metadatas]
                
                fill_where = None
                if current_ids:
                    fill_where = {
                        "original_id": {
                            "$nin": current_ids
                        }
                    }
                
                filler_query = db_manager.collection.query(
                    query_embeddings=[user_vector],
                    n_results=needed,
                    where=fill_where,
                    include=["metadatas"]
                )
                
                filler_metadatas = filler_query.get('metadatas', [[]])[0]
                metadatas.extend(filler_metadatas)

            # 최종 DTO 리스트 반환
            return [
                RecommendItemResponse(id=int(m['original_id']), type=m['type'])
                for m in metadatas
            ]

        except Exception as e:
            # 쿼리 실패 시 로깅 후 빈 리스트 반환하여 전체 쇼츠 피드 중단을 방지합니다.
            logger.error(f"🚨 추천 엔진 쿼리 에러: {str(e)}")
            return []

    def _calculate_user_vector(self, doc_ids: List[str]):
        # OpenAI text-embedding-3-small은 1536차원입니다.
        DIMENSION = 1536 
        
        if not doc_ids:
            return np.random.uniform(-0.1, 0.1, DIMENSION).tolist()

        res = db_manager.collection.get(ids=doc_ids, include=["embeddings"])
        embeddings = res.get('embeddings')
        
        if  embeddings is None or len(embeddings) == 0:
            logger.warning(f"⚠️ 참조할 아이템 {doc_ids}의 임베딩이 DB에 없습니다.")
            return np.random.uniform(-0.1, 0.1, DIMENSION).tolist() 
            
        return np.mean(embeddings, axis=0).tolist()

recommend_service = RecommendService()