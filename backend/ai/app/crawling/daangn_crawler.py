import requests
from bs4 import BeautifulSoup
import time
import csv
import os
import logging
import random

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DaangnCrawler:
    BASE_URL = "https://www.daangn.com"
    # [Location] 사용자 제보 URL or 기본 중고거래 URL
    TARGET_URL = "https://www.daangn.com/kr/buy-sell/"
    
    def __init__(self, output_file="top_articles.csv", max_items=50):
        self.output_file = output_file
        self.max_items = max_items
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }

    def fetch_hot_articles(self):
        """목록 페이지에서 상세 페이지 URL 수집"""
        logger.info(f"🔥 당근마켓 매물 목록 수집 시작 ({self.TARGET_URL})...")
        
        try:
            response = requests.get(self.TARGET_URL, headers=self.headers)
            response.raise_for_status()
            response.encoding = "utf-8" # 한글 깨짐 방지
            
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # [Smart Parsing] 특정 클래스에 의존하지 않고 링크 패턴으로 찾기
            # href가 '/kr/buy-sell/'로 시작하고, 그 뒤에 뭔가 더 있는(상세페이지) 링크 수집
            links = set() # 중복 방지
            
            for a_tag in soup.find_all('a', href=True):
                href = a_tag['href']
                # 목록 페이지 자신이나 필터 링크 제외, 실제 상세 페이지만
                # 보통상세: /kr/buy-sell/제목-ID (쿼리 스트링 없음)
                if href.startswith("/kr/buy-sell/") and len(href) > 20: 
                    if "?" in href: # 검색 결과나 필터 링크 제외
                        continue
                    
                    full_url = self.BASE_URL + href
                    links.add(full_url)
                    
                if len(links) >= self.max_items:
                    break
            
            unique_links = list(links)
            logger.info(f"✅ 총 {len(unique_links)}개의 매물 링크 확보")
            return unique_links
            
        except Exception as e:
            logger.error(f"❌ 목록 수집 중 오류: {e}")
            return []

    # CLIP Service와 동일한 카테고리 목록 (한글 기준)
    ALLOWED_CATEGORIES = [
        "디지털기기", "생활가전", "가구/인테리어", "생활/주방", "유아동",
        "여성의류", "여성잡화", "남성패션/잡화", "뷰티/미용", "스포츠/레저",
        "취미/게임/음반", "도서", "티켓/교환권/e쿠폰", "건강기능식품",
        "반려동물용품", "기타"
    ]

    def fetch_article_detail(self, url):
        """상세 페이지 내용 수집 (Meta Tag & Text Metrics)"""
        try:
            # 봇 탐지 방지 딜레이
            time.sleep(random.uniform(0.5, 1.5))
            
            response = requests.get(url, headers=self.headers)
            if response.status_code != 200:
                return None
            response.encoding = "utf-8"
                
            soup = BeautifulSoup(response.text, 'html.parser')
            page_text = soup.get_text() # 전체 텍스트에서 지표 추출
            
            # 1. Meta Tag 기반 추출
            def get_meta(property_name):
                tag = soup.select_one(f'meta[property="{property_name}"]')
                return tag.get('content') if tag else ""

            title = get_meta("og:title") or soup.title.text
            image_url = get_meta("og:image")
            
            # 2. 카테고리 추출
            category = "기타"
            category_tags = soup.find_all(string=lambda text: text and "∙" in text)
            for tag in category_tags:
                if len(tag) < 30:
                    potential_cat = tag.split("∙")[0].strip()
                    if potential_cat in self.ALLOWED_CATEGORIES:
                        category = potential_cat
                        break
                    for allowed in self.ALLOWED_CATEGORIES:
                        if allowed in potential_cat:
                            category = allowed
                            break
            
            # 카테고리 필터링
            if category not in self.ALLOWED_CATEGORIES and category != "기타":
                return None

            # 3. 본문 추출
            content = get_meta("og:description")
            if not content or len(content) < 10:
                desc_tag = soup.select_one('#article-detail') or soup.find('div', {'id': 'article-detail'})
                if desc_tag:
                    content = desc_tag.text.strip()
            
            # 4. 가격 추출
            price = "0원"
            if "|" in title:
                parts = title.split("|")
                potential_price = parts[-1].strip()
                if "원" in potential_price or any(c.isdigit() for c in potential_price):
                    price = potential_price

            # 5. 매너온도 및 인기 지표 추출
            import re
            
            # 매너온도 추출 ("36.5°C" 형태)
            # HTML 주석이 섞여있을 수 있으므로 텍스트 파싱
            temp_match = re.search(r"(\d+\.\d+)°C", page_text)
            manner_temp = float(temp_match.group(1)) if temp_match else 0.0

            # 인기 지표 (보조)
            def extract_count(keyword, text):
                match = re.search(rf"{keyword}\s*(\d+)", text)
                return int(match.group(1)) if match else 0

            view_count = extract_count("조회", page_text)
            heart_count = extract_count("관심", page_text)
            chat_count = extract_count("채팅", page_text)

            return {
                "title": title,
                "category": category,
                "price": price,
                "content": content,
                "url": url,
                "image_url": image_url,
                "manner_temp": manner_temp,
                "view_count": view_count,
                "heart_count": heart_count,
                "chat_count": chat_count
            }
            
        except Exception as e:
            logger.error(f"⚠️ 상세 페이지 파싱 오류 ({url}): {e}")
            return None

    def run(self):
        logger.info(f"🔥 당근마켓 고품질 매물 수집 시작 ({self.TARGET_URL})...")
        logger.info(f"🎯 필터 기준: 매너온도 37.0°C 이상 & 본문 20자 이상")
        
        # 1. 링크 수집
        limit_backup = self.max_items
        self.max_items = limit_backup * 5 # 충분한 후보군 확보
        
        links = self.fetch_hot_articles()
        
        logger.info("🕵️ 상세 내용 수집 및 필터링 시작...")
        results = []
        
        for idx, url in enumerate(links):
            if len(results) >= limit_backup:
                break
                
            logger.info(f"[{idx+1}/{len(links)}] 분석 중: {url}")
            data = self.fetch_article_detail(url)
            
            if data:
                # [Quality Filter]
                # 1. 매너온도 37.0°C 이상 (신뢰도)
                # 2. 본문 길이 20자 이상 (충분한 묘사)
                # 3. 이미지 필수
                is_trusted = data['manner_temp'] >= 37.0
                is_rich_content = len(data['content']) >= 20
                has_image = bool(data['image_url'])
                
                if is_trusted and is_rich_content and has_image:
                    results.append(data)
                    logger.info(f"   ✅ 수집 성공! (온도:{data['manner_temp']}°C, 하트:{data['heart_count']})")
                else:
                    reason = []
                    if not is_trusted: reason.append(f"온도낮음({data['manner_temp']})")
                    if not is_rich_content: reason.append(f"짧은본문({len(data['content'])})")
                    if not has_image: reason.append("이미지없음")
                    logger.info(f"   🚫 퀄리티 미달: {', '.join(reason)}")
        
        # [Sorting] 매너온도 내림차순 정렬
        results.sort(key=lambda x: x['manner_temp'], reverse=True)
        
        # CSV 저장
        save_dir = os.path.join(os.path.dirname(__file__), '../../data')
        os.makedirs(save_dir, exist_ok=True)
        save_path = os.path.join(save_dir, self.output_file)
        
        with open(save_path, 'w', newline='', encoding='utf-8-sig') as f:
            writer = csv.DictWriter(f, fieldnames=[
                "title", "category", "price", "content", "url", "image_url",
                "manner_temp", "view_count", "heart_count", "chat_count"
            ], escapechar='\\')
            writer.writeheader()
            writer.writerows(results)
            
        logger.info(f"🎉 크롤링 완료! 총 {len(results)}개 고품질 데이터 저장: {save_path}")

if __name__ == "__main__":
    crawler = DaangnCrawler(max_items=30)
    crawler.run()
