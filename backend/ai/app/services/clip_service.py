import torch
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import requests
from io import BytesIO
import logging

# 로깅 설정
logger = logging.getLogger(__name__)

class ClipService:
    _instance = None
    
    # 16개 확정 카테고리
    CATEGORIES = {
        "Digital Electronics, Smart Watch, Smartphone, Laptop, Tablet, Camera": "디지털기기",
        "Home Appliances, Refrigerator, Washing Machine, Air Conditioner, Vacuum": "생활가전",
        "Furniture, Interior Design, Sofa, Bed, Chair, Table": "가구/인테리어",
        "Kitchenware, Pot, Pan, Dish, Utensil": "생활/주방",
        "Baby Products, Kids Clothing, Toys": "유아동",
        "Women's Clothing, Dress, Blouse, Skirt": "여성의류",
        "Women's Accessories, Handbag, Jewelry, Scarf, Hat": "여성잡화",
        "Men's Fashion, Men's Clothing, Suits, Shoes, Men's Accessories": "남성패션/잡화",
        "Beauty Products, Cosmetics, Makeup, Skincare, Perfume": "뷰티/미용",
        "Sports Equipment, Leisure, Camping Gear, Bicycle, Exercise": "스포츠/레저",
        "Hobbies, Games, Music Albums, Musical Instruments, Figurines": "취미/게임/음반",
        "Books, Magazines, Comics": "도서",
        "Tickets, Coupons, Gift Cards, Vouchers": "티켓/교환권/e쿠폰",
        "Health Supplements, Vitamins, Medicine": "건강기능식품",
        "Pet Supplies, Dog Food, Cat Tower": "반려동물용품",
        "Others, Miscellaneous": "기타"
    }
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ClipService, cls).__new__(cls)
            cls._instance.model = None
            cls._instance.processor = None
            cls._instance.category_embeddings = None
            cls._instance.labels = list(cls.CATEGORIES.keys())
        return cls._instance

    def load_model(self):
        """서버 시작 시 모델 로드 및 임베딩 캐싱"""
        if self.model is None:
            logger.info("⚡ Loading CLIP Model...")
            try:
                self.model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
                self.processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
                self.precompute_embeddings()
                logger.info("✅ CLIP Model Loaded & Embeddings Cached")
            except Exception as e:
                logger.error(f"❌ Failed to load CLIP model: {e}")
                raise e

    def precompute_embeddings(self):
        """카테고리 텍스트 임베딩 미리 계산"""
        inputs = self.processor(text=self.labels, return_tensors="pt", padding=True)
        with torch.no_grad():
            outputs = self.model.get_text_features(**inputs)
            if hasattr(outputs, "pooler_output"):
                text_features = outputs.pooler_output
            elif hasattr(outputs, "last_hidden_state"):
                text_features = outputs.last_hidden_state 
            else:
                text_features = outputs

        # 정규화 (Cosine Similarity 계산 용)
        self.category_embeddings = text_features / text_features.norm(p=2, dim=-1, keepdim=True)

    def get_image_embedding(self, image_url: str):
        """이미지 URL에서 임베딩 벡터 추출 (List[float])"""
        try:
            import time
            # 1. 이미지 다운로드
            dl_start = time.time()
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
            response = requests.get(image_url, headers=headers, timeout=5)
            response.raise_for_status()
            image = Image.open(BytesIO(response.content))
            dl_end = time.time()
            logger.info(f"📥 이미지 다운로드 완료: {dl_end - dl_start:.4f}s")
            
            # 2. 임베딩 생성
            emb_start = time.time()
            inputs = self.processor(images=image, return_tensors="pt")
            with torch.no_grad():
                outputs = self.model.get_image_features(**inputs)
                if hasattr(outputs, "pooler_output"):
                    image_features = outputs.pooler_output
                elif hasattr(outputs, "last_hidden_state"):
                    image_features = outputs.last_hidden_state
                else:
                    image_features = outputs
            
            # 정규화
            image_features = image_features / image_features.norm(p=2, dim=-1, keepdim=True)
            
            # Tensor -> List 변환 (호출자가 tensor가 필요하면 변환해서 사용)
            return image_features 
            
        except Exception as e:
            logger.error(f"⚠️ Embedding Generation Failed: {e}")
            return None

    def predict_category_from_embedding(self, image_features) -> tuple[str, float]:
        """이미지 임베딩(Tensor or List)을 받아 (카테고리, 신뢰도) 반환 - 최적화용"""
        try:
            # Tensor 변환 (List인 경우)
            if isinstance(image_features, list):
                image_features = torch.tensor(image_features)
            
            # 차원 확인 (Batch 차원 없으면 추가)
            if image_features.dim() == 1:
                image_features = image_features.unsqueeze(0)

            # 3. 유사도 계산
            similarity = (100.0 * image_features @ self.category_embeddings.T).softmax(dim=-1)
            
            # 4. Top-1 선정
            values, indices = similarity[0].topk(1)
            top_index = indices[0].item()
            score = values[0].item()
            
            predicted_label = self.labels[top_index]
            korean_category = self.CATEGORIES[predicted_label]
            
            return korean_category, score
        except Exception as e:
            logger.error(f"⚠️ CLIP Analysis from Embedding Failed: {e}")
            return "기타", 0.0

    def predict_category(self, image_url: str) -> tuple[str, float]:
        """이미지 URL을 받아 (카테고리, 신뢰도) 반환"""
        image_features = self.get_image_embedding(image_url)
        if image_features is None:
            return "기타", 0.0
        
        return self.predict_category_from_embedding(image_features)

clip_service = ClipService()
