from app.services.embedding import embedding_service
from app.db.chromadb import db_manager
from app.schemas.item import ItemCreate
from app.schemas.item import ItemType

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

recommend_service = RecommendService()