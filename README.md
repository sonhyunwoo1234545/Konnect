# Kookminet

> 대학생의 일상을 더 나아지게 만드는 서비스

대학생이 학교생활과 일상에서 겪는 불편함을 찾아 해결하는 개인 프로젝트입니다.

- **배포 URL:** 준비 중
- **발표 자료:** 준비 중
- **시연 영상:** 준비 중

## 프로젝트 상태

현재는 **기획 단계**입니다. 서비스 주제와 핵심 기능을 정하면 이 문서를 갱신합니다.

## 해결하려는 문제

_기획 확정 후 작성합니다._

## 핵심 기능

| #   | 기능 | 설명 | 상태 |
| --- | ---- | ---- | ---- |
| 1   |      |      | 예정 |
| 2   |      |      | 예정 |
| 3   |      |      | 예정 |

## 주요 화면

| #   | 화면 | 경로 | 상태 |
| --- | ---- | ---- | ---- |
| 1   |      |      | 예정 |
| 2   |      |      | 예정 |
| 3   |      |      | 예정 |
| 4   |      |      | 예정 |

## 기술 스택

| 구분       | 사용 기술                     |
| ---------- | ----------------------------- |
| 프레임워크 | React 19, TypeScript, Vite    |
| 라우팅     | React Router                  |
| 스타일     | Tailwind CSS v4               |
| 폰트       | Pretendard                    |
| 품질       | ESLint, Prettier              |
| 테스트     | Vitest, React Testing Library |
| 배포       | Vercel (예정)                 |

## 시작하기

Node.js `22.22.2` 이상(또는 `24.15.0` 이상)이 필요합니다.

```bash
npm install
npm run dev
```

| 명령                   | 설명                                                     |
| ---------------------- | -------------------------------------------------------- |
| `npm run dev`          | 개발 서버 실행                                           |
| `npm run build`        | 타입 검사 후 프로덕션 빌드                               |
| `npm run preview`      | 빌드 결과 미리보기                                       |
| `npm run lint`         | ESLint 검사                                              |
| `npm run format`       | Prettier로 코드 정리                                     |
| `npm run format:check` | Prettier 형식 검사                                       |
| `npm run test`         | Vitest 실행 (한 번만 실행하려면 `npm run test -- --run`) |

## 폴더 구조

```text
src/
  app/         앱 진입과 라우팅
  components/  공통 컴포넌트 (layout/ 등)
  pages/       화면 단위 컴포넌트
  styles/      전역 스타일과 디자인 토큰
  test/        테스트 설정
docs/          회고록, AI 활용 내역
```

## 문서

- [개발 회고록](docs/RETROSPECTIVE.md)
- [AI 활용 내역](docs/AI_USAGE.md)
