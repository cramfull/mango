import chromadb
import logging
from app.core.config import settings

# 로그 설정
logger = logging.getLogger(__name__)

class ChromaDBManager:
    def __init__(self):
        """
        ChromaDB 초기화: 로컬 저장소 설정 및 컬렉션 생성
        """
        try:
            # 1. 데이터를 로컬 폴더(db_data)에 영구 저장하도록 설정
            self.client = chromadb.PersistentClient(path="./db_data")
            
            # 2. 'mango_items'라는 이름의 컬렉션(RDB의 테이블 개념)을 생성하거나 가져옴
            # metadata={"hnsw:space": "cosine"} -> 코사인 유사도를 사용하여 의미적 거리를 계산
            self.collection = self.client.get_or_create_collection(
                name="mango_items",
                metadata={"hnsw:space": "cosine"} 
            )
            logger.info("✅ ChromaDB가 성공적으로 연결되었습니다. (Collection: mango_items)")
        except Exception as e:
            logger.error(f"❌ ChromaDB 연결 중 오류 발생: {e}")
            raise e

    def save_item(self, doc_id: str, vector: list[float], metadata: dict):
        """
        벡터와 메타데이터(ID, 타입, 카테고리 등)를 저장하거나 업데이트(Upsert)합니다.
        """
        try:
            self.collection.upsert(
                ids=[doc_id],           # 고유 ID (예: "AUCTION_1", "BOARD_10")
                embeddings=[vector],    # OpenAI가 만든 1536차원 벡터
                metadatas=[metadata]    # 필터링에 사용할 부가 정보 (type, sub_type, title 등)
            )
            logger.info(f"💾 아이템 저장 완료: {doc_id}")
        except Exception as e:
            logger.error(f"🚨 ChromaDB 저장 에러 ({doc_id}): {e}")
            raise e

    def query_items(self, query_vector: list[float], limit: int = 5, where_filter: dict = None):
        """
        입력된 벡터와 가장 유사한 아이템들을 찾아 반환합니다.
        where_filter를 통해 특정 타입(BUY/BYE)만 골라낼 수 있습니다.
        """
        try:
            results = self.collection.query(
                query_embeddings=[query_vector],
                n_results=limit,
                where=where_filter  # 예: {"type": "AUCTION"}
            )
            return results
        except Exception as e:
            logger.error(f"🚨 ChromaDB 검색 에러: {e}")
            raise e

    def delete_item(self, doc_id: str):
        """아이템 삭제 (게시글이 삭제되었을 때 호출)"""
        try:
            self.collection.delete(ids=[doc_id])
            logger.info(f"🗑️ 아이템 삭제 완료: {doc_id}")
        except Exception as e:
            logger.error(f"🚨 ChromaDB 삭제 에러: {e}")

# 어디서든 편하게 꺼내 쓸 수 있도록 인스턴스 미리 생성 (싱글톤)
db_manager = ChromaDBManager()

def get_chroma_client():
    """다른 모듈에서 ChromaDB Client에 직접 접근할 때 사용 (예: 별도 컬렉션 생성)"""
    return db_manager.client