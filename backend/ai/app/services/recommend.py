import logging
import numpy as np
from typing import List, Dict
from app.services.embedding import embedding_service
from app.db.chromadb import db_manager
from app.schemas.item import ItemCreate, ItemType
from app.schemas.recommend import PersonalItemRequest, RecommendItemResponse

# 로그 설정
logger = logging.getLogger(__name__)

class RecommendService:
    def process_and_save(self, item: ItemCreate):
        # 1. 텍스트 분리 및 정제
        # 제목/내용/카테고리 각각 임베딩 생성
        prefix = f"[{item.sub_type.value}]" if item.type == ItemType.BOARD else "[AUCTION]"
        
        # 텍스트 구성
        # 제목: Prefix + Title
        text_title = f"{prefix} {item.title}"
        # 내용: Content
        text_content = item.content
        # 카테고리: Category Name
        text_category = item.category_name
        
        # 2. 임베딩 생성 (3번 호출)
        vectors = {
            "title": embedding_service.get_embedding(text_title),
            "content": embedding_service.get_embedding(text_content),
            "category": embedding_service.get_embedding(text_category)
        }
        
        doc_id = f"{item.type.value}_{item.item_id}"
        
        # 3. 메타데이터 (공통)
        metadata = {
            "original_id": item.item_id,
            "type": item.type.value,
            "sub_type": item.sub_type.value,
            "category": item.category_name,
            "title": item.title,
            "author_id": item.author_id or 0
        }
        
        # 4. 저장 (DB Manager가 알아서 3곳에 뿌림)
        db_manager.save_item(doc_id, vectors, metadata)
        return doc_id

    def get_recommendations(self, request: PersonalItemRequest) -> List[RecommendItemResponse]:
        # 가중치 설정 (Title > Category > Content)
        WEIGHTS = {
            "title": 0.5,
            "category": 0.3,
            "content": 0.2
        }

        # 1. 취향 벡터 계산 (Board와 Auction 각각 독립적으로 가중치 계산)
        board_doc_ids = [f"BOARD_{id}" for id in request.recentBoardIds]
        auction_doc_ids = [f"AUCTION_{id}" for id in request.auctionRecentIds]
        
        # {"title": vec, "content": vec, "category": vec}
        user_vectors = self._calculate_user_vectors(board_doc_ids, auction_doc_ids)

        # 2. 필터 목록 생성
        exclude_ids = [int(i) for i in request.excludeBoardIds + request.excludeAuctionIds]
        
        # ChromaDB $nin 조건
        where_clause = None
        if exclude_ids:
            where_clause = {
                "original_id": { "$nin": exclude_ids }
            }

        try:
            # 3. DB 쿼리 실행 (필드별 검색)
            combined_limit = request.count * 2
            
            raw_results = db_manager.query_items(
                query_vectors=user_vectors,
                limit=combined_limit,
                where_filter=where_clause
            )

            # 4. 결과 병합 및 점수 계산 (Weighted Reranking)
            merged_scores = {} 
            
            for field, res in raw_results.items():
                if not res.get('ids'): continue
                
                ids = res['ids'][0]
                dists = res['distances'][0]
                metas = res['metadatas'][0]
                
                weight = WEIGHTS.get(field, 0.2)
                
                for i, doc_id in enumerate(ids):
                    similarity = 1 - dists[i] 
                    
                    if doc_id not in merged_scores:
                        merged_scores[doc_id] = {
                            "score": 0.0,
                            "metadata": metas[i],
                            "type": metas[i]['type'],
                            "original_id": metas[i]['original_id']
                        }
                    
                    merged_scores[doc_id]["score"] += similarity * weight

            # 5. 점수순 정렬
            sorted_items = sorted(
                merged_scores.values(), 
                key=lambda x: x['score'], 
                reverse=True
            )
            
            # 6. 상위 N개 추출
            final_items = sorted_items[:request.count]
            logger.info(f"✅ 최종 추천 개수: {len(final_items)}개")

            # 7. 부족하면 채우기 (Fallback)
            if len(final_items) < request.count:
                needed = request.count - len(final_items)
                logger.warning(f"⚠️ 검색 결과 부족 ({len(final_items)}/{request.count}). {needed}개를 추가로 채웁니다.")
                
                # 이미 결과에 포함된 ID는 절대 중복되지 않도록 제외
                current_result_ids = [item['original_id'] for item in final_items]
                
                # Title 컬렉션에서 보충 (가장 대표성이 있으므로)
                # user_vectors['title'] 사용
                # 제외 조건: 이미 뽑은 것들만 제외 (사용자의 원래 exclude_ids는 무시하여 결과 보장)
                
                # $nin 리스트가 비어있으면 에러가 발생하므로 분기 처리
                where_fallback = None
                if current_result_ids:
                    where_fallback = {"original_id": {"$nin": current_result_ids}}
                
                fallback_query = db_manager.collections['title'].query(
                    query_embeddings=[user_vectors['title']], 
                    n_results=needed * 2, 
                    where=where_fallback,
                    include=["metadatas"]
                )
                
                if fallback_query['ids'] and fallback_query['ids'][0]:
                    fb_metas = fallback_query['metadatas'][0]
                    
                    for i, meta in enumerate(fb_metas):
                         original_id = meta['original_id']
                         if original_id in current_result_ids:
                             continue
                             
                         final_items.append({
                             "score": 0.0, 
                             "metadata": meta,
                             "type": meta['type'],
                             "original_id": original_id
                         })
                         current_result_ids.append(original_id)
                         
                         if len(final_items) >= request.count:
                             break

            return [
                RecommendItemResponse(id=int(item['original_id']), type=item['type'])
                for item in final_items
            ]

        except Exception as e:
            logger.error(f"🚨 추천 엔진 쿼리 에러: {str(e)}")
            return []

    def _calculate_user_vectors(self, board_ids: List[str], auction_ids: List[str]) -> Dict[str, List[float]]:
        DIMENSION = 1536
        result_vector = {}
        
        all_ids = board_ids + auction_ids
        
        # 0. 기록이 없으면 바로 랜덤 벡터 반환
        if not all_ids:
            for field in ["title", "content", "category"]:
                result_vector[field] = np.random.uniform(-0.1, 0.1, DIMENSION).tolist()
            return result_vector
        
        # 1. DB에서 모든 벡터 한 번에 가져오기
        vectors_map = db_manager.get_vectors_by_ids(all_ids)
        
        # 2. 가중치 계산 (Board/Auction 각각 독립적으로 Decay 적용)
        decay_rate = 0.05 
        
        for field in ["title", "content", "category"]:
            target_vectors = []
            weights = []
            
            field_map = vectors_map.get(field, {})
            
            # (1) 게시글(Board) 가중치 적용
            for i, doc_id in enumerate(board_ids):
                if doc_id in field_map:
                    target_vectors.append(field_map[doc_id])
                    # 최신일수록 1.0에 가까움
                    w = max(0.1, 1.0 - (i * decay_rate))
                    weights.append(w)

            # (2) 경매(Auction) 가중치 적용 (독립적인 순서 i 사용)
            for i, doc_id in enumerate(auction_ids):
                if doc_id in field_map:
                    target_vectors.append(field_map[doc_id])
                    # 여기도 0번부터 다시 1.0 시작! (균형)
                    w = max(0.1, 1.0 - (i * decay_rate))
                    weights.append(w)
            
            if not target_vectors:
                result_vector[field] = np.random.uniform(-0.1, 0.1, DIMENSION).tolist()
            else:
                weighted_avg = np.average(target_vectors, axis=0, weights=weights)
                result_vector[field] = weighted_avg.tolist()
                
        return result_vector

recommend_service = RecommendService()