# Flattening the Curve

UNIST에서 개발한 COVID-19 방역정책 교육용 시리어스 게임입니다.
에이전트 기반 SEIHR 시뮬레이션 위에서 싱글/멀티플레이어(협력 COOP / 경쟁 COMP)로 방역정책을 설계하고 그 결과를 확인합니다.

## 구조

```
core/     공유 시뮬레이션 로직 (simNode.js, worker.js — Web Worker에서 실행)
client/   프론트엔드 (game.html, js/, css/, img/, data/)
server/   Express REST API + Socket.IO 멀티플레이어 서버
```

## 실행

### 싱글플레이 (서버 없음, GitHub Pages)

`https://<계정>.github.io/COVID_Simulation/`에 접속하면 로그인 없이 혼자 플레이합니다.
GitHub Pages(`*.github.io`)에서는 자동으로 싱글 모드가 되며, 다른 곳에서는 주소 끝에 `?mode=solo`를 붙이면 됩니다.
싱글 모드는 서버 이벤트를 브라우저 안에서 대신 처리하므로(`client/js/localmode.js`) 점수 저장이나 멀티플레이는 없습니다.

저장소 설정에서 **Settings → Pages → Build and deployment → Source: Deploy from a branch → `master` / `(root)`** 로 한 번 켜면 배포됩니다.

### 멀티플레이 (서버)

```bash
cd server
npm install
cp .env.example .env    # 필요 시 SERVER_PORT, DATA_DIR 수정
node index.js
```

서버가 `client/`와 `core/`를 정적 파일로 함께 서빙하므로 브라우저에서 `http://<서버 주소>:3000/game.html`로 접속합니다.
멀티 모드는 로그인과 팀 동기화에 Socket.IO를 사용하므로 서버가 실행 중이어야 합니다. 주소를 직접 지정하려면 `client/game.html`에서 `window.SERVER_URL`을 설정하고, 서버 없이 쓰는 주소에서 멀티로 강제하려면 `?mode=online`을 붙입니다.

## 서버 데이터

`DATA_DIR`(기본 `./data`) 아래에 학교별 디렉토리를 둡니다.

```
data/
└── <school>/
    ├── students.json   # [{ "studentID": "...", "name": "..." }, ...]
    ├── team.json       # { "teamType": "COOP" | "COMP" }
    └── <studentID>/trials.json   # 결과 (서버가 자동 기록)
```

### REST API

| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/list` | 학교 목록 |
| GET | `/api/list?school=X` | 학교 내 학생 목록 |
| GET | `/api/score?school=X&student=Y` | 학생 결과 조회 |
| POST | `/api/score?school=X&student=Y` | 결과 저장 |
| GET | `/api/file?filename=X` | `DATA_DIR` 내 설정 파일 |

## 라이선스

[LICENSE.md](LICENSE.md) 참조.
