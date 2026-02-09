
import csv
import logging
import os
import time
from typing import List, Dict

from app.services.clip_service import ClipService
from app.db.chromadb import get_chroma_client

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class StyleLoader:
    def __init__(self, csv_path: str, collection_name: str = "mango_styles"):
        self.csv_path = csv_path
        self.collection_name = collection_name
        self.chroma_client = get_chroma_client()
        self.clip_service = ClipService()
        
        # 모델 로드 (임베딩 생성을 위해 필수)
        self.clip_service.load_model()
        
        # 컬렉션 생성 또는 가져오기
        try:
            self.collection = self.chroma_client.get_or_create_collection(name=self.collection_name)
            logger.info(f"✅ ChromaDB Collection '{self.collection_name}' ready.")
        except Exception as e:
            logger.error(f"❌ Failed to get collection: {e}")
            raise e

    def load_data(self):
        """CSV 데이터를 읽어서 ChromaDB에 적재"""
        if not os.path.exists(self.csv_path):
            logger.error(f"❌ CSV File not found: {self.csv_path}")
            return

        logger.info(f"📂 Loading data from {self.csv_path}...")
        
        with open(self.csv_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            
        total_count = len(rows)
        logger.info(f"📊 Found {total_count} items. Starting ingestion...")

        ids = []
        embeddings = []
        metadatas = []
        documents = []

        for idx, row in enumerate(rows):
            try:
                # 1. 필수 데이터 확인
                url = row.get('url')
                image_url = row.get('image_url')
                title = row.get('title')
                content = row.get('content')
                
                if not url or not image_url or not title:
                    logger.warning(f"Skipping row {idx}: Missing essential fields")
                    continue

                # 2. 이미지 임베딩 생성 (Local CLIP)
                # ClipService.get_image_embedding returns a Tensor [1, 512]
                logger.info(f"[{idx+1}/{total_count}] Processing: {title[:20]}...")
                embedding_tensor = self.clip_service.get_image_embedding(image_url)
                
                if embedding_tensor is None:
                    logger.warning(f"⚠️ Failed to generate embedding for: {url}")
                    continue
                
                # Tensor -> List[float] 변환
                embedding_list = embedding_tensor[0].tolist()

                # 3. 데이터 준비
                # ID: URL 사용 (고유성 보장)
                ids.append(url)
                embeddings.append(embedding_list)
                
                # Metadata (RAG 검색 시 Few-shot Prompt 구성용)
                # 모든 값은 문자열/숫자 등 기본 타입이어야 함
                metadata = {
                    "title": title,
                    "category": row.get('category', '기타'),
                    "price": row.get('price', '0원'),
                    "content": content[:500], # 너무 긴 내용은 자름 (DB 용량 고려)
                    "manner_temp": float(row.get('manner_temp', 0.0)),
                    "heart_count": int(row.get('heart_count', 0)),
                    "image_url": image_url
                }
                metadatas.append(metadata)
                
                # Document (Optional, 검색 보조용 텍스트)
                documents.append(f"{title} | {content[:200]}")
                
                # 배치 처리 권장 (여기선 10개씩)
                if len(ids) >= 10:
                    self._upsert_batch(ids, embeddings, metadatas, documents)
                    ids, embeddings, metadatas, documents = [], [], [], []
                    
            except Exception as e:
                logger.error(f"❌ Error processing row {idx}: {e}")

        # 남은 데이터 처리
        if ids:
            self._upsert_batch(ids, embeddings, metadatas, documents)
            
        logger.info("🎉 All data loaded successfully!")

    def _upsert_batch(self, ids, embeddings, metadatas, documents):
        """ChromaDB에 배치 단위 업서트"""
        try:
            self.collection.upsert(
                ids=ids,
                embeddings=embeddings,
                metadatas=metadatas,
                documents=documents
            )
            logger.info(f"   💾 Upserted {len(ids)} items.")
        except Exception as e:
            logger.error(f"❌ ChromaDB Upsert Failed: {e}")

if __name__ == "__main__":
    # 실행 경로 기준 데이터 위치 설정
    base_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(base_dir, '../../data/top_articles.csv')
    
    loader = StyleLoader(csv_path)
    loader.load_data()
