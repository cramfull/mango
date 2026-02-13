#!/bin/bash

# 데이터 초기화 마커 파일 확인 (chroma_data는 영구 Volume으로 마운트됨)
LOCK_FILE="/app/chroma_data/.initialized"

if [ ! -f "$LOCK_FILE" ]; then
    echo "🔄 [Init] 스타일 데이터 초기 적재 시작..."
    
    # style_loader 모듈 실행
    # (주의: app 패키지를 인식하기 위해 루트 디렉토리에서 실행)
    python -m app.services.style_loader
    
    # 종료 코드 확인
    if [ $? -eq 0 ]; then
        echo "✅ [Init] 데이터 적재 완료."
        touch "$LOCK_FILE"
    else
        echo "❌ [Init] 데이터 적재 실패. 로그를 확인하세요."
        # 실패해도 서버는 띄우도록 설정 (서비스 중단 방지)
    fi
else
    echo "⏩ [Init] 데이터가 이미 존재합니다. 초기화 건너뜀."
fi

# 메인 서버 실행
echo "🚀 [Server] Uvicorn 서버 시작..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
