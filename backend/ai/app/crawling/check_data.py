import csv
import os
import statistics

def check_data_quality(file_path):
    print(f"🕵️ Data Verification Started: {file_path}")
    
    if not os.path.exists(file_path):
        print("❌ File not found!")
        return

    rows = []
    with open(file_path, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    total_count = len(rows)
    print(f"✅ Total Items: {total_count}")

    if total_count == 0:
        print("❌ No data found.")
        return

    # 1. 누락 데이터 확인
    empty_titles = sum(1 for r in rows if not r['title'])
    empty_content = sum(1 for r in rows if not r['content'] or len(r['content']) < 5)
    empty_price = sum(1 for r in rows if not r['price'])
    
    # 2. 본문 길이 분석 (스타일 학습에 충분한지)
    content_lengths = [len(r['content']) for r in rows if r['content']]
    avg_len = statistics.mean(content_lengths) if content_lengths else 0
    
    # 3. 카테고리 분포
    categories = {}
    for r in rows:
        cat = r.get('category', 'Unknown')
        categories[cat] = categories.get(cat, 0) + 1

    # 4. 매너온도 분석 (신뢰도 지표)
    temps = []
    low_temp_count = 0
    for r in rows:
        try:
            t = float(r.get('manner_temp', 0))
            temps.append(t)
            if t < 37.0:
                low_temp_count += 1
        except ValueError:
            pass

    avg_temp = statistics.mean(temps) if temps else 0
    max_temp = max(temps) if temps else 0
    min_temp = min(temps) if temps else 0

    print("\n📊 Quality Report:")
    print(f" - Empty Titles: {empty_titles}")
    print(f" - Poor Content (<5 chars): {empty_content} ({(empty_content/total_count)*100:.1f}%)")
    print(f" - Avg Content Length: {avg_len:.1f} chars")
    
    print("\n🌡️ Manner Temperature Analysis:")
    print(f" - Average: {avg_temp:.1f}°C")
    print(f" - Max: {max_temp:.1f}°C")
    print(f" - Min: {min_temp:.1f}°C")
    if low_temp_count > 0:
        print(f" ⚠️ Warning: {low_temp_count} items have low manner temperature (< 37.0°C)")
    else:
        print(f" ✅ All items meet the manner temperature criteria (>= 37.0°C)")

    print("\n📂 Category Distribution:")
    for cat, count in categories.items():
        print(f" - {cat}: {count}")

    print("\n💰 Price Format Check (Sample):")
    for i, r in enumerate(rows[:5]):
        print(f" - [{i}] {r['title'][:20]}... : {r['price']} (Temp: {r.get('manner_temp', 'N/A')}°C)")

    if empty_content > total_count * 0.5:
        print("\n⚠️ WARNING: More than 50% of items have poor content.")
    elif avg_temp < 37.0:
         print("\n⚠️ WARNING: Average manner temperature is low.")
    else:
        print("\n✅ Data looks good for training!")

if __name__ == "__main__":
    # csv 경로: 현재 스크립트 기준 ../../data/top_articles.csv
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, '../../data/top_articles.csv')
    check_data_quality(data_path)
