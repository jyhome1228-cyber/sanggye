# 임시 공개 페이지 준비 중 안내

공개 페이지 8개(404 포함)에 적용된 임시 준비 중 화면입니다. 관리자 페이지는 변경하지 않았습니다.

- 닫기 버튼 없이 전체 뷰포트를 덮고, 기존 본문은 `hidden` / `inert` / `aria-hidden`으로 숨깁니다.
- CSS는 각 페이지 head에 직접 포함하여 외부 CSS 로드 전에도 적용됩니다. 기존 본문, 메타데이터, 자산은 보존합니다.
- 정적 GitHub Pages 화면에서의 가림 처리이며 인증/접근 제어는 아닙니다. 페이지 소스나 파일 직접 URL 접근까지 제한할 수 없습니다.
- 정식 오픈 시 각 HTML에서 MAINTENANCE MODE 주석과 `style#sanggye-maintenance-style`, `section.sanggye-maintenance-screen`, `body`의 sanggye-maintenance 클래스, `div#sanggye-live-content`의 시작·종료 태그만 제거합니다. 내부 본문은 유지합니다.
- 검색 메타데이터는 변경하지 않았습니다.
