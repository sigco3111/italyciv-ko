# italyciv-ko

[![미리보기](screenshots/map.png)](https://sigco3111.github.io/italyciv-ko/)

**전략 게임처럼 그린 이탈리아, 한국어판.** 모든 헥스, 도시, 숫자는 이탈리아 공개 데이터(ISTAT, Il Sole 24 Ore "삶의 질", Natural Earth, UNESCO 등, 앱 내 알마낙의 *출처* 항목 참고)에서 나옵니다.

▶ 지금 플레이: https://sigco3111.github.io/italyciv-ko/

원작은 [linker81/italyciv](https://github.com/linker81/italyciv)이며, 이 저장소는 원작의 전체 코드와 데이터를 한국어로 옮긴 한글화 버전입니다.

## 원작에 대하여

원작은 **Claude Opus 5.5**(Anthropic)를 활용한 실험입니다. [Andrej Karpathy](https://karpathy.ai)가 공개한 [usaciv](https://karpathy.ai/usaciv) 코드에서 출발해, Claude가 최소한의 사람 개입만으로 프로젝트를 이탈리아에 맞게 바꿨습니다. 새 데이터 파이프라인, 도시로서의 광역시·도, 이탈리아 주(州), 그리고 이탈리아어/영어 인터페이스가 그 결과입니다. 무엇보다 모델의 표현 능력, 즉 공개 데이터를 읽기 쉽고 재미있는 지도로 바꾸는 데 어디까지 갈 수 있는지를 시험하는 프로젝트입니다.

## 한글화 내용

- 인터페이스 전체(상단 바, 렌즈, 자문관, 알마낙, 도움말, 검색, 공유 화면)를 한국어로 번역했습니다.
- 107개 도시와 20개 주의 이름, 불가사의 52곳, 자원·지형·인구·소득 등 모든 데이터 라벨을 한국어로 옮겼습니다.
- 상단 바의 IT | EN | KO 버튼으로 언어를 바꿀 수 있으며, 기본 언어는 한국어입니다. 선택한 언어는 브라우저에 저장됩니다(localStorage 키 `italiaciv.lang`).
- 한국어 번역이 없는 문자열은 영어, 그 다음 이탈리아어 순으로 대체 표시됩니다.
- 한글 검색을 지원합니다. 도시·지역 검색창에서 "로마", "밀라노"처럼 한글로 입력하면 바로 찾을 수 있습니다.

## 스크린샷

| 지도 | 알마낙 | 도시 화면 |
| --- | --- | --- |
| ![지도](screenshots/map.png) | ![알마낙](screenshots/almanac.png) | ![도시](screenshots/city.png) |

## 로컬에서 실행하기

정적 사이트입니다(ES 모듈 + Canvas 2D, 빌드 단계 없음). 이 폴더를 HTTP로 서빙하세요. 예를 들어 `python3 -m http.server 8765`를 실행하고 http://127.0.0.1:8765 를 열면 됩니다.

## 면책 조항 (원작 그대로)

**이것은 분석 도구가 아니라 오락용 작품입니다.** 이 지도는 탐험하고 즐기라고 만든 것이지, 결론을 내리거나 지역을 비교하거나 의사결정에 쓰라고 만든 것이 아닙니다.

실험작으로, 어떤 보증도 없이 **있는 그대로** 제공됩니다.
- 데이터는 제3자 공개 출처에서 왔으며 오류가 있거나, 오래되었거나, 불완전하게 가공되었을 수 있습니다. 앱에 명시된 대로 일부 요소(예: 토지 피복, 유적 위치)는 추정이거나 수작업으로 배치되었습니다.
- 여기 있는 어떤 내용도 공식 통계나 조언이 아닙니다. 수치에 의존하기 전에 원출처를 확인하세요.
- 개인 사이드 프로젝트로, Andrej Karpathy, Anthropic, ISTAT 또는 어떤 데이터 제공자와도 제휴하거나 그들의 지지를 받지 않습니다.

## 라이선스

코드: MIT License([LICENSE](LICENSE) 참고). 원작과 마찬가지로 저작권은 Andrej Karpathy에 있습니다. 데이터는 앱 내 *출처*에 열거된 원래 라이선스를 따릅니다. 특히 Il Sole 24 Ore "삶의 질" 지표는 CC BY-NC 4.0이므로 데이터를 상업적으로 재사용할 수 없습니다.

원작: [linker81/italyciv](https://github.com/linker81/italyciv) · 원형: [Andrej Karpathy의 usaciv](https://karpathy.ai/usaciv)
