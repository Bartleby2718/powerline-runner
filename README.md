# Powerline Runner 3D (전선 위 러너 3D 로드뷰)

차 창밖 가공전선 위를 달리는 상상을 실제 지도 3D 로드뷰 위에서 즐기는 웹 게임입니다.

## 플레이 모드

1. **🇺🇸 Fairfax Drive, Arlington VA — Google 실사 3D (`index.html`)**
   - **CesiumJS + Google Maps Photorealistic 3D Tiles**로 알링턴(Bluemont → Ballston–MU → Virginia Square–GMU → Clarendon, 2.2 km) 실제 3D 스캔 도로 위를 **대각 3D** 시점으로 주행합니다.
   - 브라우저에서 본인 Google Maps Platform API 키(`Map Tiles API` 활성화)를 입력하면 즉시 실사 3D 타일이 로드됩니다. (키는 로컬 브라우저에만 저장되며 별도 서버로 전송되지 않습니다.)
   - **지표 자동보정**(`scene.sampleHeight`) 및 ±12m 슬라이더로 실사 3D 타일 노면 높이에 전봇대·버스 높이를 정확히 맞출 수 있습니다.
2. **🇰🇷 전주 백제대로 — 국토부 브이월드(V-World) 실사 3D (`korea.html`)**
   - **브이월드 WebGL 3D API 3.0** 기반으로 전주 백제대로(완산구청 → 롯데백화점 → 백제교·전주천 → 전북대학교, 5.2 km) 실제 3D 건물·지형 위를 **대각 3D** 시점으로 주행합니다.
   - 브라우저에서 본인 브이월드 무료 인증키와 등록 도메인을 입력하면 로컬 `localStorage`에만 저장되어 안전하게 실행됩니다.
3. **⚡ 전주 백제대로 & Fairfax Drive — 키 없이 OSM 3D (`osm3d.html`)**
   - API 키 없이 바로 플레이 가능한 순수 WebGL 3D 입체 도시 버전 (실제 OpenStreetMap 3D 건물·교차로·백제교/전주천 포함).

## 조작법
- **`Space` / `↑` / 화면 탭**: 점프 / 2단 점프
- **`↓`**: 아래 전선으로 하강 (공중에서는 급강하)
- **`C`**: 3D 시점 전환 (`대각 3D` 기본 / `차창 3D` / `추적 3D`)
- **하단 랜드마크 바 클릭**: 원하는 교차로·메트로역·랜드마크로 즉시 워프
