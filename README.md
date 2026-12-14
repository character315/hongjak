# 홍작 찻장

[설치, Firebase 연결, 테스트 및 배포 안내](hongjak-tea/README.md)

로컬 미리보기는 저장소 루트에서 다음 명령을 실행한 후 http://localhost:8000 에서 확인합니다.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory hongjak-tea/frontend
```

Firebase 설정 전에는 브라우저별로 예시 데이터를 저장합니다. GitHub Pages 워크플로는 필수 Firebase 웹 설정이 비어 있으면 게시를 중단합니다.
