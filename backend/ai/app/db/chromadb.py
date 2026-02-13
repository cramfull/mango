import chromadb
import logging
import concurrent.futures
from app.core.config import settings

# 로그 설정
logger = logging.getLogger(__name__)

class ChromaDBManager:
    def __init__(self):
        """
        ChromaDB 초기화: 로컬 저장소 설정 및 컬렉션 생성 (Multi-Collection)
        """
        try:
            # 1. 데이터를 로컬 폴더(db_data)에 영구 저장하도록 설정
            self.client = chromadb.PersistentClient(path=settings.CHROMA_DB_PATH)
            
            # 2. 3개의 컬렉션 생성 (제목, 내용, 카테고리)
            # metadata={"hnsw:space": "cosine"} -> 코사인 유사도 사용
            self.collections = {
                "title": self.client.get_or_create_collection(name="mango_titles", metadata={"hnsw:space": "cosine"}),
                "content": self.client.get_or_create_collection(name="mango_contents", metadata={"hnsw:space": "cosine"}),
                "category": self.client.get_or_create_collection(name="mango_categories", metadata={"hnsw:space": "cosine"}),
            }
            logger.info("✅ ChromaDB Multi-Collection 연결 완료 (titles, contents, categories)")
        except Exception as e:
            logger.error(f"❌ ChromaDB 연결 중 오류 발생: {e}")
            raise e

    def save_item(self, doc_id: str, vectors: dict, metadata: dict):
        """
        3개의 컬렉션에 각각 벡터와 (복제된) 메타데이터를 저장합니다. parallel하게 처리됩니다.
        vectors: {"title": [...], "content": [...], "category": [...]}
        """
        try:
            # 병렬 처리를 위한 내부 함수
            def _save_single(field, vector):
                if field in self.collections:
                    self.collections[field].upsert(
                        ids=[doc_id],
                        embeddings=[vector],
                        metadatas=[metadata]
                    )
            
            with concurrent.futures.ThreadPoolExecutor() as executor:
                futures = [
                    executor.submit(_save_single, field, vector) 
                    for field, vector in vectors.items()
                ]
                # 모든 작업 완료 대기 (에러 발생 시 여기서 raise 될 수 있음)
                for future in concurrent.futures.as_completed(futures):
                    future.result()

            logger.info(f"💾 Multi-Field 아이템 저장 완료 (Parallel): {doc_id}")
        except Exception as e:
            logger.error(f"🚨 ChromaDB 저장 에러 ({doc_id}): {e}")
            raise e

    def query_items(self, query_vectors: dict, limit: int = 20, where_filter: dict = None):
        """
        각 필드별로 검색을 수행하고 결과를 반환합니다. (Parallel Execution)
        """
        results = {}
        try:
            # 병렬 처리를 위한 내부 함수
            def _query_single(field, vector):
                if field in self.collections:
                    return field, self.collections[field].query(
                        query_embeddings=[vector],
                        n_results=limit,
                        where=where_filter,
                        include=["metadatas", "distances"]
                    )
                return field, None

            with concurrent.futures.ThreadPoolExecutor() as executor:
                futures = [
                    executor.submit(_query_single, field, vector)
                    for field, vector in query_vectors.items()
                ]
                
                for future in concurrent.futures.as_completed(futures):
                    field, res = future.result()
                    if res:
                        results[field] = res
                        
            return results
        except Exception as e:
            logger.error(f"🚨 ChromaDB 검색 에러: {e}")
            raise e
    def delete_item(self, doc_id: str):
        """모든 컬렉션에서 아이템 삭제"""
        try:
            for col in self.collections.values():
                col.delete(ids=[doc_id])
            logger.info(f"🗑️ 아이템 삭제 완료: {doc_id}")
        except Exception as e:
            logger.error(f"🚨 ChromaDB 삭제 에러: {e}")

    def get_vectors_by_ids(self, doc_ids: list[str]):
        """
        주어진 ID들에 대한 각 필드별 ‘ID -> Vector’ 맵을 반환합니다.
        return: {"title": {"id1": [v1], "id2": [v2]}, "content": {...}, ...}
        """
        result = {"title": {}, "content": {}, "category": {}}
        if not doc_ids:
            return result
            
        try:
            for field, col in self.collections.items():
                # include=["embeddings"] 필수
                record = col.get(ids=doc_ids, include=["embeddings"])
                # numpy array의 모호성 오류 방지를 위해 len() 체크 사용
                if record and len(record.get('ids', [])) > 0 and len(record.get('embeddings', [])) > 0:
                    # zip으로 ID와 Vector를 묶어서 딕셔너리로 변환
                    for i, doc_id in enumerate(record['ids']):
                        result[field][doc_id] = record['embeddings'][i]
            return result
        except Exception as e:
            logger.error(f"🚨 벡터 조회 실패: {str(e)}")
            return result


# 어디서든 편하게 꺼내 쓸 수 있도록 인스턴스 미리 생성 (싱글톤)
db_manager = ChromaDBManager()

def get_chroma_client():
    return db_manager.client