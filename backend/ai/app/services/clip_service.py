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
    
    # 16개 확정 카테고리 (한국어 -> 영어 매핑이 필요할 수 있으나, CLIP 다국어 모델 혹은 영문 태그 사용 권장)
    # 현재는 정확도를 위해 영문으로 변환하여 임베딩하거나, Multilingual CLIP을 상정
    # 여기서는 'openai/clip-vit-base-patch32' (영문 기반)을 사용한다고 가정하고, 카테고리를 직관적인 영어로 매핑합니다.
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
            # 호환성 처리: Tensor가 아닌 객체로 반환될 경우 (transformers 버전에 따라 상이)
            if hasattr(outputs, "pooler_output"):
                text_features = outputs.pooler_output
            elif hasattr(outputs, "last_hidden_state"): # 혹시 몰라 추가
                text_features = outputs.last_hidden_state 
            else:
                text_features = outputs

        # 정규화 (Cosine Similarity 계산 용)
        self.category_embeddings = text_features / text_features.norm(p=2, dim=-1, keepdim=True)

    def get_image_embedding(self, image_url: str):
        """이미지 URL에서 임베딩 벡터 추출 (List[float])"""
        try:
            # 1. 이미지 다운로드
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
            response = requests.get(image_url, headers=headers, timeout=5)
            response.raise_for_status()
            image = Image.open(BytesIO(response.content))
            
            # 2. 임베딩 생성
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
            
            # Tensor -> List 변환
            return image_features # Tensor 반환 (내부 연산용)
            
        except Exception as e:
            logger.error(f"⚠️ Embedding Generation Failed: {e}")
            return None

    def predict_category(self, image_url: str) -> tuple[str, float]:
        """이미지 URL을 받아 (카테고리, 신뢰도) 반환"""
        try:
            image_features = self.get_image_embedding(image_url)
            if image_features is None:
                return "기타", 0.0

            # 3. 유사도 계산 (Dot Product)
            # image_features: [1, 512], category_embeddings: [16, 512] -> [1, 16]
            similarity = (100.0 * image_features @ self.category_embeddings.T).softmax(dim=-1)
            
            # 4. 가장 높은 확률의 카테고리 선정
            values, indices = similarity[0].topk(1)
            top_index = indices[0].item()
            score = values[0].item()
            
            predicted_label = self.labels[top_index]
            korean_category = self.CATEGORIES[predicted_label]
            
            logger.info(f"🔍 CLIP Prediction: {predicted_label} -> {korean_category} ({score:.4f})")
            
            return korean_category, score

        except Exception as e:
            logger.error(f"⚠️ CLIP Analysis Failed: {e}")
            return "기타", 0.0 # 실패 시 기본값

clip_service = ClipService()
