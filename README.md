# 1977 상계동 화장지

태평제지의 창업 이야기와 브랜드, 준비 중인 제품을 소개하는 정적 웹사이트입니다.

현재 공개 주소: https://jyhome1228-cyber.github.io/sanggye/

## 페이지 구성

| 경로 | 내용 |
| --- | --- |
| `/` | 브랜드 소개와 주요 콘텐츠 안내 |
| `/story/` | 창업 이야기와 브랜드의 원칙 |
| `/products/` | 일상·선물 컬렉션 소개 |
| `/products/detail/` | 일상용 화장지의 제품 방향과 출시 안내 |
| `/archive/` | 창업, 철학, 디자인에 관한 기록 |
| `/shop/` | 출시 및 공식 판매처 안내 |
| `/contact/` | 태평제지 공식 전화·이메일·문의 안내 연결 |
| `/404.html` | 없는 주소에서 다른 페이지로 이동하는 안내 |
| `/admin/` | 별도 Firebase 설정이 필요한 관리자 화면 |

## 로컬 확인

프레임워크나 빌드 도구 없이 HTML, CSS, JavaScript로 동작합니다. 저장소 폴더 이름이 `sanggye`인 경우 저장소에서 다음 명령을 실행합니다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory ..
```

브라우저에서 `http://127.0.0.1:8000/sanggye/`를 엽니다. 상위 디렉터리부터 제공하면 GitHub Pages의 `/sanggye/` 경로와 404 페이지의 절대 경로를 함께 확인할 수 있습니다. 기본 Python 서버는 자동 404 문서 연결을 제공하지 않으므로, 로컬에서는 `/sanggye/404.html`도 직접 확인합니다.

## 소스 구조

- `assets/css/style.css`: 공개 페이지의 공통 디자인과 반응형 스타일.
- `assets/js/main.js`: 모바일 메뉴, 배너 전환, 연도 표시.
- `assets/images/logo.svg`: 제공받은 원본 로고.
- `assets/images/`: 공개 페이지에 사용하는 삽화, 모티프, 패턴, 공유 이미지.
- `sitemap.xml`: 공개 페이지 목록.
- `docs/website-maintenance.md`: 콘텐츠 교체, 공개 전 확인, 주소 변경 안내.
- `docs/design-system.md`: 색상·글꼴·레이아웃 기준.
- `docs/admin-setup.md`: 관리자 연결에 필요한 설정과 현재 범위.

## 현재 서비스 범위

브랜드 소개와 페이지 이동은 정적 페이지로 제공합니다. 문의 페이지에서는 태평제지 공식 전화·이메일과 외부 문의 안내 페이지로 연결합니다. 회사 정보와 연락처는 2026-12-14에 [태평제지 공식 홈페이지](https://tp1977.com/) 및 [문의·제휴 페이지](https://tp1977.com/inquiry/)에서 확인했습니다.

실제 제품 사진·확정 사양과 판매처 링크는 추가 준비가 필요합니다. 이 사이트 안에는 결제나 자체 문의 접수 기능이 없으며, 문의 저장·전달을 관리자와 연동하지 않았습니다. 외부 문의 폼의 제출·수신 테스트도 수행하지 않았습니다. 브랜드 필름은 실제 영상이 준비된 후 추가하며, 현재 홈페이지에는 영상 영역을 표시하지 않습니다. 관리자 화면도 Firebase 설정 없이는 운영 데이터와 연결되지 않습니다.

## 콘텐츠 원칙

- 공개된 브랜드 이야기와 확정된 정보만 사용합니다.
- 창업 삽화는 실제 역사 사진과 구분해 표시합니다.
- 제품 이미지, 성능·인증 정보, 가격, 판매처를 임의로 만들지 않습니다.
- 원본 로고의 형태와 비율을 유지합니다.
- 미공개 기획 자료, 고객 정보, 서비스 계정 키는 저장소에 넣지 않습니다.

## Check before publishing

Run `python scripts/check_site.py` to verify public routes, anchors, required metadata, the sitemap and sharing image. Run `node --check assets/js/main.js` for JavaScript syntax, then review navigation and layout in a browser. These checks do not verify a live payment or inquiry service.
