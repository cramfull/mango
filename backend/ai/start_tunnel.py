
import os
import subprocess
import sys
from dotenv import load_dotenv

# .env 로드
load_dotenv()

def start_tunnel():
    ssh_host = os.getenv("SSH_HOST")
    ssh_user = os.getenv("SSH_USER")
    ssh_key_path = os.getenv("SSH_KEY_PATH")

    if not all([ssh_host, ssh_user, ssh_key_path]):
        print("❌ Error: SSH settings are missing in .env")
        print("Please set SSH_HOST, SSH_USER, and SSH_KEY_PATH.")
        return

    # 윈도우 경로 호환성 처리 (역슬래시 등)
    ssh_key_path = os.path.abspath(ssh_key_path)

    print(f"🔌 Starting SSH Tunnel to {ssh_user}@{ssh_host}...")
    print(f"🔑 Key File: {ssh_key_path}")
    print("🚀 Forwarding: localhost:8000 -> remote:8000 (Reverse Tunnel)")
    
    # 명령어 구성
    # -i: 키 파일
    # -R 8000:localhost:8000 : 원격 8000번 포트를 내 로컬 8000번으로 연결
    # -N : 원격 쉘 실행 안 함 (터널링 잡용)
    # -o StrictHostKeyChecking=no : 첫 접속 시 호스트 키 확인으로 멈추는 것 방지 (보안상 주의 필요하나 자동화 위해 사용)
    cmd = [
        "ssh",
        "-i", ssh_key_path,
        "-R", "0.0.0.0:8000:127.0.0.1:8000", # Remote(any:8000) -> Local(8000)
        "-L", "8762:localhost:8761", # Local(8762) -> Remote(8761) : 내가 원격 유레카 서버 호출용 (8762로 우회)
        "-N",
        f"{ssh_user}@{ssh_host}",
        "-o", "StrictHostKeyChecking=no" 
    ]

    try:
        # subprocess.run은 프로세스가 끝날 때까지 대기함 (-N 옵션 때문에 터널 연결 중엔 계속 실행 상태)
        subprocess.run(cmd, check=True)
    except KeyboardInterrupt:
        print("\n🛑 Tunnel stopped by user.")
    except Exception as e:
        print(f"\n❌ Tunnel failed: {e}")

if __name__ == "__main__":
    start_tunnel()
