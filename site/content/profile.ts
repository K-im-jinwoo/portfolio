import type { CapabilityLink } from "@/components/capability-links";

export const profile = {
  nameKo: "김진우",
  nameEn: "Jinwoo Kim",
  role: "업무 시스템 개발자 · C#·React·AI 업무 자동화",
  headline: "김진우",
  email: "jwkim6166@gmail.com",
  github: "https://github.com/K-im-jinwoo",
  intro:
    "2024년 7월부터 (주)하이텍정보시스템에서 C#·.NET 기반 학사·MES와 React·TypeScript 기반 QMS·모니터링 화면 개발·유지보수에 참여하고 있습니다. 기존 MSSQL 프로시저와 사내 API를 연동해 권한·승인 상태별 업무 흐름을 실제 운영 환경에 반영해 왔으며, 모바일 원격 개발(Porta)과 개인 지식 관리(LLM WIKI)로 AI 업무 자동화 영역을 넓히고 있습니다. 자동화 도구와 개인 프로젝트에서는 요구사항·샘플 전달과 실행 결과 확인을 맡고, 코드와 테스트 구현은 AI 코딩 도구에 위임해 역할을 구분합니다.",
  experience: [
    {
      period: "2024.07 — 현재",
      organization: "(주)하이텍정보시스템",
      description:
        "학사·MES·QMS 업무 시스템 개발·유지보수 참여 및 반복 업무 자동화",
    },
  ],
  education: [
    {
      period: "2018.03 — 2024.02",
      organization: "동의대학교",
      description: "산업ICT기술공학과 · 학사",
    },
  ],
  skills: {
    "업무 사용 (개발·유지보수)": [
      "C#",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "ASP.NET WebForms",
      "WinForms",
      ".NET Framework",
      "DevExpress",
      "DevExtreme",
      "TanStack Query",
      "Chart.js",
      "Tailwind CSS",
      "ExcelJS",
    ],
    "데이터 · 운영 연계": [
      "MSSQL (기존 Stored Procedure·API 연계)",
      "REST API 연동",
      "VBA 매크로 삽입·코드 변환",
      "Git",
    ],
    "AI 도구 활용 구축 (개인·자동화)": [
      "Python",
      "PySide6",
      "FastAPI",
      "OpenAI API / Agents SDK",
      "Hermes Agent",
      "n8n",
      "SQLite",
      "Docker",
    ],
  },
} as const;

export const capabilities = [
  {
    title: "학사·입학 업무 화면 개발·유지보수",
    description:
      "7개 탭 전과 처리, 20개 탭 통합학적조회, 입학전형 23개 화면의 확정 처리 등 실제 운영 학사 화면 개발에 참여했습니다.",
    href: "/projects/academic-transfer-workflow",
  },
  {
    title: "QMS 권한·승인 연동 및 화면 개선",
    description:
      "기존 API·DB 프로시저를 연계해 단계별 검사 승인과 탭별 조회·변경 항목 저장 기능을 운영 화면에 반영했습니다.",
    href: "/projects/qms-approval-system",
  },
  {
    title: "Porta 모바일 원격 개발",
    description:
      "PC에서 진행 중인 AI 작업의 변경 내용을 휴대폰으로 확인하고 승인하거나 다음 요청을 보냅니다.",
    href: "/projects/porta-mobile-remote",
  },
  {
    title: "LLM WIKI 문서 검색과 메모 저장",
    description:
      "Telegram과 Slack에서 이전 기록의 출처를 확인하고, 저장을 요청한 일반 메모는 Inbox에 바로 남깁니다.",
    href: "/projects/wiki-knowledge-system",
  },
] satisfies CapabilityLink[];
