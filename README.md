# 눈꽃표

https://nunkkotpyo.netlify.app

AI에게 "겨울 눈꽃 산행하기 좋은 산"을 물으면 덕유산 곤돌라를 권합니다. 그런데 겨울 주말 곤돌라는 예약제이고, 표는 2주 전 오후 5시에 열립니다. 눈꽃표는 갈 날을 고르면 표가 열리는 날과 시각을 알려 주고 달력에 넣어 줍니다. 한라산 백록담 예약도 같은 방식으로 알려 줍니다.

## GenRank API

- 쓰는 경로: `GET https://www.genrank.com/api/v2/questions/{slug}/results?language=ko&week=YYYY-MM-DD`
- 질문: `travel-mountains-best-general-2` 하나, 최근 4주
- 쓰는 값: `week_start`, `question.text`, `models[].model_id`, `models[].name`, `responses[].model_id`, `responses[].response_text`
- 화면에 쓰는 곳: 첫 화면의 "AI 답 N개가…" 문장과 측정 기간, 인용 카드. 모두 `count.mjs`가 답 원문에서 셉니다.
- 열쇠는 `GENRANK_API_KEY` 환경 변수로만 읽습니다. 브라우저 코드와 `site/`에는 들어가지 않습니다.

## 만들기와 갱신

Node 22 이상만 있으면 됩니다. 설치할 패키지는 없습니다. GenRank에서 받은 열쇠를 `GENRANK_API_KEY` 환경 변수에 넣고 실행합니다.

```bash
node fetch-ai.mjs                    # 최근 4주 답을 받고 이어서 site/를 만든다. 한국 답은 일요일마다 나온다
SITE=https://내주소 node build.mjs    # 받아 둔 답으로 화면만 다시 만들기
node --test rules.test.mjs           # 여는 시각 계산 시험. 열쇠 없이 된다
```

답 원문은 `answers.json`에 쌓이고 저장소에는 올리지 않습니다. 다른 자리에 두려면 `ANSWERS` 환경 변수로 줍니다. 공개하는 폴더는 `site/`뿐입니다. API가 오류를 내면 화면을 고치지 않고 멈추므로, 공개된 화면은 마지막으로 성공한 답을 그대로 보여 줍니다. 마지막 측정이 3주보다 오래되면 화면에 알립니다.

## 여는 시각의 근거

- 덕유산 곤돌라: 겨울 주말·공휴일 예약제. 타는 날의 13일 전(타는 날을 넣어 2주) 오후 5시. [예약 안내](https://www.mdysresort.com/gondora/20011525_reserve_gondora1.asp)와 [예약 달력](https://www.mdysresort.com/gondora/res_gon1.asp)의 여는 날 12개와 맞춰 봤습니다(2026-12-30).
- 한라산 백록담: 앞달 첫 업무일 오전 9시. [탐방 예약 안내](https://visithalla.jeju.go.kr/contents/contents.do?id=49)
- 공휴일: 2027년 월력요항. 임시공휴일이 생기면 `rules.js`의 `HOLIDAYS`에 더합니다.
- 남은 표 수는 보여 주지 않습니다. 리조트 화면을 자동으로 읽지 않습니다.

## 만든 도구와 자료

- AI 답을 센 방법: 같은 질문에 대한 답에서 곤돌라, 예약, 여는 때를 말했는지 낱말로 찾아 셌다(`count.mjs`).
- 코드: Claude Code
- 곤돌라와 팻말 그림: Codex 이미지 생성(실제 사진이 아님)
- 글꼴: 페이퍼로지(jsDelivr 눈누 배포본)
