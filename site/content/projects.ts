export type ProjectTier = "featured" | "supporting";
export type ProjectKind = "업무 프로젝트" | "개인 프로젝트" | "산학 프로젝트";
export type RoleTrackId =
  | "all"
  | "business-system"
  | "ax-automation"
  | "agent-tools";

export type RoleTrack = {
  id: Exclude<RoleTrackId, "all">;
  label: string;
  description: string;
  slugs: string[];
};

export type ProjectLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type ProjectVisual = {
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export type ProjectSampleStage = {
  label: string;
  heading: string;
  rows: Array<{
    key: string;
    value: string;
  }>;
};

export type ProjectSampleExample = {
  title: string;
  note: string;
  stages: ProjectSampleStage[];
};

export type ProjectSnapshot = {
  problem: string;
  role: string;
  change: string;
  scope: string;
};

export type ProjectComparison = {
  before: string[];
  after: string[];
};

export type ProjectMetric = {
  value: string;
  label: string;
  note?: string;
};

export type ProjectStep = {
  label: string;
  detail: string;
};

export type ProjectArchitecture = {
  title?: string;
  inputFlowLabel?: string;
  curationFlowLabel?: string;
  outputFlowLabel?: string;
  inputs: ProjectStep[];
  router: ProjectStep;
  branches: Array<{
    label: string;
    steps: ProjectStep[];
  }>;
  curation: ProjectStep[];
  knowledgeBase: ProjectStep;
};

export type ProjectEvidence = {
  src: string;
  alt: string;
  caption: string;
  note: string;
  query: string;
  facts: string[];
  sources: string[];
};

export type Project = {
  slug: string;
  projectKind: ProjectKind;
  verificationScope: string;
  title: string;
  period: string;
  role: string;
  context: string;
  stack: string[];
  summary: string;
  tier: ProjectTier;
  links?: ProjectLink[];
  visuals?: ProjectVisual[];
  sampleExample?: ProjectSampleExample;
  snapshot: ProjectSnapshot;
  comparison?: ProjectComparison;
  discovery?: string;
  decisions?: string[];
  system?: ProjectStep[];
  architecture?: ProjectArchitecture;
  evidence?: ProjectEvidence;
  verification: string[];
  limits: string[];
  metrics: ProjectMetric[];
};

export const projects: Project[] = [
  {
    slug: "academic-transfer-workflow",
    projectKind: "업무 프로젝트",
    verificationScope: "실제 운영 시스템",
    title: "대학 학사·입학 업무 시스템",
    period: "2024.07 — 2026.02",
    role: "학사·입학 화면 개발·유지보수 참여 · 기존 DB 프로시저 연계",
    context: "대학 학사·입학 시스템 / 실제 운영 시스템",
    stack: [
      "C#",
      "ASP.NET WebForms",
      "DevExpress",
      "MSSQL (Stored Procedure 연계)",
    ],
    summary:
      "레거시 화면 전환과 신규·개선 화면 개발에 참여해 전과 7개 탭 처리, 16개 탭 통합학적조회, 입학전형 확정 제어를 실제 운영 학사 시스템에 반영한 프로젝트입니다.",
    tier: "featured",
    snapshot: {
      problem:
        "학사·입학 업무를 웹 화면으로 전환·개선하면서 신청·접수·결과 등록·승인 단계별 제약과 확정 여부에 따른 수정 제한을 화면에 반영해야 했습니다.",
      role: "레거시 화면 전환 및 신규·개선 화면 개발·유지보수 참여, 상태별 화면 제어 적용, 기존 업무 서비스·DB 프로시저 연동",
      change:
        "전과 업무를 7개 탭으로 구성해 상태별 수정·삭제·결과 입력을 제어하고 최종 승인에 학적 반영 호출을 연결했습니다. 통합학적조회 16개 탭, 실기고사 배점 Excel 일괄 등록, 23개 입학전형 화면의 확정 처리 패턴을 적용했습니다.",
      scope:
        "전과 신청·승인 화면, 16개 탭 통합학적조회, 실기고사 배점 Excel 업로드, 23개 신입학·편입학 전형 화면의 확정 제어 개발·유지보수에 참여했습니다. 기존 DB 프로시저와 업무 서비스를 연동했으며 실제 운영 환경에서 사용되었습니다.",
    },
    comparison: {
      before: [
        "레거시 화면 전환 과정에서 전과·입학 업무의 진행 단계별 수정 가능 범위와 확정 상태를 화면마다 일관되게 제어해야 했습니다.",
        "학생 학적·성적·장학·등록·졸업 정보가 여러 화면에 흩어져 있었고, 실기고사 배점 입력 등 반복 등록 업무가 존재했습니다.",
      ],
      after: [
        "전과 7개 탭과 23개 입학전형 화면에서 진행 상태·확정 여부에 따라 입력·수정·삭제 기능을 제어하고 처리 결과를 안내합니다.",
        "16개 탭 통합학적조회에서 선택한 탭의 UserControl과 데이터를 조회하고, 실기고사 배점은 Excel 파일로 일괄 등록합니다.",
      ],
    },
    discovery:
      "전과와 입학 업무는 접수·승인된 자료와 확정된 결과의 수정 가능 범위가 서로 다르고, 최종 승인 단계가 학적 반영 처리로 이어집니다. 기존 DB 프로시저와 서비스를 유지하면서 화면 단에서 상태별 제어와 안내가 누락되지 않도록 구성해야 했습니다.",
    decisions: [
      "전과 업무는 신청, 접수, 확정·출력, 접수 처리, 명단 조회, 결과 등록, 승인 처리의 7개 탭으로 구성되어 단계별 조회와 처리를 제공합니다.",
      "신청 상태와 확정 여부를 함께 확인해 수정·삭제 버튼과 결과 입력 허용 범위를 제어합니다.",
      "조회·등록·승인에 필요한 파라미터를 기존 업무 서비스 및 DB 프로시저에 전달하고, 처리 결과와 오류 메시지를 화면에 표시합니다.",
      "최종 승인 경로에는 학적 반영 서비스 호출이 연결되어 있습니다.",
      "통합학적조회는 학적·성적·장학·등록·졸업 등 16개 탭으로 구성하고, 활성화된 탭의 UserControl과 데이터를 조회하도록 구성했습니다.",
      "실기고사 배점의 Excel 일괄 등록(WebMethod·Stored Procedure 연계)과 23개 입학전형 화면의 공통 확정 처리 및 수정 제한 기능을 반영했습니다.",
    ],
    system: [
      { label: "신청·접수", detail: "전과 신청 조회·접수·반려 및 상태별 수정 제한" },
      { label: "결과·승인", detail: "전입 결과 확정 및 최종 승인 시 학적 반영 연계" },
      { label: "통합학적", detail: "16개 탭 중 선택된 탭의 UserControl·데이터 조회" },
      { label: "입학전형", detail: "실기 배점 Excel 업로드 및 23개 화면 확정 제어" },
    ],
    verification: [
      "소스 코드 기준 전과 7개 탭의 조회·처리 흐름과 상태·확정 여부에 따른 수정·삭제 제어가 반영되어 있습니다.",
      "최종 승인 경로에 학적 반영 서비스 호출이 연결되어 있으며, 실제 대학 업무 담당자가 사용하는 운영 시스템에 적용되었습니다.",
      "저장소 이력 기준 16개 탭 통합학적조회, 실기고사 배점 Excel 등록, 23개 입학전형 화면의 공통 확정 처리 적용 내역을 확인했습니다.",
    ],
    limits: [
      "DB 프로시저(Stored Procedure)는 직접 작성하지 않았으며, 기존 프로시저와 업무 서비스를 화면·C# 코드에 연동했습니다.",
      "과거 작업 중 본인 직접 작성과 AI 도구 활용의 시점별 분담 비율은 별도로 구분되지 않습니다.",
      "업무 처리 시간 단축이나 오류 감소율 같은 정량적 운영 수치는 별도로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "qms-approval-system",
    projectKind: "업무 프로젝트",
    verificationScope: "실제 운영 시스템",
    title: "QMS 검사·승인 업무 시스템",
    period: "2025.08.14 — 2026.04.02",
    role: "검사·승인 화면 개발·유지보수 참여 · 기존 API·DB 프로시저 연동",
    context: "QMS / 실제 운영 시스템",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "DevExtreme",
      "TanStack Query",
      "MSSQL 연동",
      "PM2",
    ],
    summary:
      "검사 결과 입력·판정과 권한별 승인 흐름을 화면에 반영하고, 탭별 조회 캐시 분리와 변경 항목 저장을 적용한 실제 운영 품질관리(QMS) 웹 시스템입니다.",
    tier: "featured",
    snapshot: {
      problem:
        "검사 결과는 Inspector·Reviewer·Approval 단계로 나뉘며, 사용자 권한과 QC 유형에 따라 처리 가능한 승인 동작이 달라 화면에서 이를 구분해 제어해야 했습니다.",
      role: "검사·승인 화면 개발·유지보수 참여, 사용자별 권한 확인 및 기존 API·DB 프로시저 연동, 공통 UI 개선 및 PM2 배포 참여",
      change:
        "검사 조건별 승인 상태를 조회해 권한에 따라 CONFIRM 버튼을 제어하고, QC 승인 경로를 분리해 연결했습니다. 검사 상세 탭별 캐시 분리와 설비 점검계획의 변경 항목 저장 로직을 적용했습니다.",
      scope:
        "검사 결과 입력·OK/NG 판정, LOT SOP·NG 상세 팝업, 검토·승인 화면, 기존 API·DB 프로시저 연동, 탭별 캐시 분리, 변경 필드 저장 및 공통 UI 개선에 참여했습니다. 개발·개선 기능은 실제 운영 시스템에서 사용되었습니다.",
    },
    comparison: {
      before: [
        "동일한 검사 데이터라도 사용자 권한과 진행 단계(Inspector·Reviewer·Approval) 및 QC 여부에 따라 허용 동작을 구분해야 했습니다.",
        "검사 상세 탭 이동과 설비 점검계획 수정 시 불필요한 재조회나 미변경 항목 저장을 줄일 필요가 있었습니다.",
      ],
      after: [
        "작업일·검사명·Work Center·품목·Shift 조건으로 승인 상태를 조회하고, 사용자 권한에 맞는 CONFIRM 버튼만 활성화합니다.",
        "검사 상세 데이터를 탭별 캐시로 분리하고, 점검계획은 원본 대비 실제 변경된 필드만 저장(원래 값으로 되돌린 항목 제외)합니다.",
      ],
    },
    discovery:
      "검사 결과 승인 화면에서는 일반 승인과 QC 승인이 서로 다른 조회·저장 경로를 사용해야 했고, 승인 직후 목록과 권한 상태가 함께 갱신되어야 현업 화면에서 상태 불일치가 발생하지 않았습니다.",
    decisions: [
      "작업일·검사명·Work Center·품목·Shift 조건으로 승인 대상과 현재 진행 상태를 먼저 조회하고, 사용자 권한과 검사 상태가 모두 맞을 때만 Reviewer·Approval 단계의 CONFIRM 버튼을 활성화했습니다.",
      "일반 승인과 QC 승인이 같은 화면에 섞이면 권한 판단이 충돌할 수 있어, QC 승인 흐름은 별도 조회·권한 확인 경로로 분리해 기존 API·MSSQL 프로시저와 연동했습니다.",
      "승인 결과 저장 직후 관련 목록과 권한 상태를 함께 재조회하도록 연결해, 승인 직후 화면과 실제 상태가 어긋나지 않게 했습니다.",
      "검사 상세 탭 이동 시 불필요한 재조회를 줄이기 위해 탭별 캐시 키로 분리했고, 설비 점검계획 저장 시에는 전체 행 대신 원본 값 대비 실제 변경된 필드만 추출해 저장(원래 값으로 되돌린 항목 제외)했습니다.",
      "Dialog·Popup·VerticalGrid 등 공통 UI 개선과 PM2 기반 운영 배포 과정에 참여했습니다.",
    ],
    architecture: {
      title: "검사 결과 승인 및 화면 연동 흐름",
      inputFlowLabel: "승인 대상 조회",
      curationFlowLabel: "권한 확인·승인 처리",
      outputFlowLabel: "결과 반영",
      inputs: [
        {
          label: "검사 조건",
          detail: "작업일·검사명·Work Center·품목·Shift",
        },
        {
          label: "검사 결과",
          detail: "단계별 승인 대상 및 LOT SOP·NG 상세 정보",
        },
      ],
      router: {
        label: "승인 목록·상태 조회",
        detail: "기존 API·DB 프로시저를 통해 검사 결과와 승인 상태를 조회",
      },
      branches: [
        {
          label: "권한·상태 제어",
          steps: [
            { label: "사용자 권한 확인", detail: "처리 가능한 승인 단계(Reviewer·Approval) 확인" },
            { label: "승인 버튼 제어", detail: "권한과 현재 상태에 따라 CONFIRM 버튼 제어" },
          ],
        },
        {
          label: "승인·저장 실행",
          steps: [
            { label: "QC 별도 승인 경로", detail: "QC 승인 조회·권한 경로를 분리 처리" },
            { label: "저장 및 상태 갱신", detail: "승인·변경분 저장 후 목록과 권한 상태 재조회" },
          ],
        },
      ],
      curation: [
        { label: "변경 항목 판별", detail: "점검계획 수정 시 원본과 다른 필드만 추출" },
        { label: "탭별 캐시 분리", detail: "검사 상세 탭 단위 조회 캐시 관리" },
      ],
      knowledgeBase: {
        label: "QMS 운영 데이터",
        detail: "기존 API와 DB 프로시저를 통해 반영된 검사·승인 결과",
      },
    },
    verification: [
      "검사 조건별 승인 목록 조회, 사용자 권한에 따른 Reviewer·Approval CONFIRM 버튼 제어, QC 별도 승인 연동이 반영되어 있습니다.",
      "저장소 이력 기준 검사 상세의 탭별 캐시 분리, 설비 점검계획의 변경 필드 저장, VerticalGrid 등 공통 컴포넌트 개선 내역을 확인했습니다.",
      "2025년 8월부터 2026년 4월까지 참여해 반영한 검사·승인 기능이 실제 운영 시스템에서 사용된 것을 확인했습니다.",
    ],
    limits: [
      "DB 프로시저는 직접 작성하지 않았으며, 기존 API와 DB 프로시저를 프론트엔드 화면 로직에 연동했습니다.",
      "과거 작업 중 본인 직접 작성과 AI 도구 활용의 시점별 분담 비율은 별도로 구분되지 않습니다.",
      "승인 처리 시간 단축이나 조회 부하 감소율 같은 정량 수치는 별도로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "production-quality-dashboard",
    projectKind: "업무 프로젝트",
    verificationScope: "업무 시스템 개발 중",
    title: "생산·품질·납기 모니터링 대시보드",
    period: "2026.03 — 현재",
    role: "현장 요구사항 반영 · AI 활용 화면 구현 · 조회 연계 참여",
    context: "생산·품질 웹 시스템",
    stack: [
      "React",
      "TypeScript",
      "Next.js",
      "React Query",
      "DevExtreme",
      "Chart.js",
      "MSSQL 연동",
    ],
    summary:
      "생산 공정·실적, DPU·불량 통계, 호기별 일정·납기 현황을 현장 화면에 맞춰 시각화하고 주기적 DB 조회(Polling)로 연결한 모니터링 웹 시스템입니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "공정 진행률, 계획 대비 실적, 품질 지표, 호기별 납기 등 조회 기준이 다른 데이터를 현장 화면과 태블릿 규격에 맞춰 표시하고 주기적으로 갱신해야 했습니다.",
      role: "본인: 현장 화면 요구사항 전달·기존 API 및 MSSQL 조회 연계 확인 / AI 구현: 공정 맵·상태 카드·품질 차트·HeatMap·일정 화면 및 조회 훅 코드 작성",
      change:
        "공정 흐름과 상태 카드, DPU·불량 유형 차트 및 HeatMap, Super Module 주간 계획·납기 화면을 구성하고 React Query Polling 기반 데이터 재조회를 적용했습니다.",
      scope:
        "생산·품질·Super Module 대시보드 화면 구성, 기존 API·MSSQL Stored Procedure 연계, 현장 태블릿용 반응형 레이아웃 적용에 참여했습니다.",
    },
    discovery:
      "생산 현황은 공정·호기별 진행률로, 품질 현황은 기간·공급업체·불량 유형별 집계로, 일정 현황은 주간 계획과 목표 납기를 기준으로 표시해야 했습니다. 각 화면의 조회 기준을 맞추고 현장에서 지연 여부를 색상과 카드로 구분할 수 있도록 요구사항을 반영했습니다.",
    decisions: [
      "생산 대시보드는 공정 맵과 상태 카드를 배치해 전체 공정 흐름과 개별 진행률을 함께 표시합니다.",
      "품질 대시보드는 불량 통계를 Bar·Doughnut 차트로 시각화하고, 공정별 불량 분포는 HeatMap으로 나타냅니다.",
      "Super Module 화면은 주간 계획과 호기별 목표 납기를 비교하고, 납기 임박도와 지연 상태에 따라 색상을 구분합니다.",
      "React Query Polling으로 조회 데이터를 주기적으로 갱신하며, 현장 태블릿 해상도를 고려한 반응형 레이아웃을 적용했습니다.",
    ],
    system: [
      { label: "조회 연계", detail: "기간·공정·호기 조건으로 기존 API·MSSQL SP 호출" },
      { label: "생산 화면", detail: "공정 맵·상태 카드·계획 대비 실적 표시" },
      { label: "품질 화면", detail: "DPU·불량 유형 차트 및 공정별 HeatMap 시각화" },
      { label: "일정 화면", detail: "Super Module 호기별 작업 현황과 목표 납기 비교" },
      { label: "주기 갱신", detail: "React Query Polling 기반 DB 데이터 재조회" },
    ],
    verification: [
      "저장소 이력 및 화면 기준 생산 공정 맵, 품질 대시보드, Super Module 일정 화면과 조회 훅 구성을 확인했습니다.",
      "공정별 상태 카드, 계획 대비 실적, DPU·불량 차트, 호기별 납기 표시 및 반응형 레이아웃이 반영되어 있습니다.",
    ],
    limits: [
      "데이터 갱신은 주기적 DB Polling 방식이며, 모든 설비·센서가 실시간으로 연동된 구조는 아닙니다(장비 상태 등 일부 항목은 고정값 포함).",
      "DB 프로시저는 직접 작성하지 않았으며, 요구사항을 전달해 AI로 화면·차트 코드를 구현하고 연계를 확인했습니다.",
      "현장 판단 시간 단축이나 조회 부하 변화 같은 정량 수치는 별도로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "excel-export-optimization",
    projectKind: "업무 프로젝트",
    verificationScope: "업무 시스템 적용",
    title: "고해상도 이미지 Excel Export 개선 적용",
    period: "2026.02 — 현재",
    role: "기존 화면의 Excel 출력 개선 적용 참여 · 출력 결과 확인",
    context: "MES / WinForms 업무",
    stack: ["C#", ".NET", "WinForms", "Excel Export", "Stream"],
    summary:
      "고해상도 이미지가 다수 포함된 Grid Excel Export에서 발생하던 메모리 부족 및 이미지 배치 틀어짐 문제에 대해, 사전 리사이징·Stream 처리·슬롯 배치 개선이 적용된 사례입니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "Grid 기반 Excel Export 시 4,500px 이상(약 3.6MB)의 고해상도 이미지를 한 셀에 여러 장 삽입하면 메모리 부족 오류가 발생하고, 출력된 Excel에서 스크롤 지연과 이미지 위치·여백 틀어짐이 나타났습니다.",
      role: "기존 WinForms 화면의 Excel Export 이미지 처리 개선 적용 참여 및 출력 파일 표시 상태 확인",
      change:
        "원본 고해상도 이미지를 그대로 넣던 방식에서 Excel 삽입 전 400px 기준 축소, Stream 기반 로드 및 자원 정리, 셀 내 슬롯 기준 정렬 로직이 적용된 코드로 변경되었습니다.",
      scope:
        "WinForms Grid의 Excel Export 경로에 이미지 사전 리사이징, Stream 로드·자원 해제, 문서 단위 통일 및 셀 내 슬롯 배치가 반영되었으며 출력 결과를 확인했습니다.",
    },
    comparison: {
      before: [
        "4,500px 이상·약 3.6MB 원본 이미지를 그대로 로드해 Excel 셀에 삽입하면서 메모리 부족과 출력 후 스크롤 지연이 발생했습니다.",
        "한 셀에 여러 이미지를 넣을 때 단위 차이와 배치 계산 문제로 이미지 위치와 여백이 어긋났습니다.",
      ],
      after: [
        "Excel 삽입 전 이미지를 400px 기준으로 사전 축소하고 Stream 로드 및 사용 후 자원 정리를 적용했습니다.",
        "셀 영역을 슬롯 단위로 나누고 비율 유지와 중앙 정렬을 적용해 다중 이미지 배치를 정리했습니다.",
      ],
    },
    discovery:
      "특정 검사 데이터에 4,500px 이상·약 3.6MB급 고해상도 이미지가 여러 장 포함될 때 Export가 실패하거나 출력된 시트의 이미지 정렬이 깨지는 조건이 확인되었고, 이미지 축소·Stream 정리·슬롯 정렬 방식을 적용해 출력을 개선했습니다.",
    decisions: [
      "원본 이미지를 byte[] 전체로 적재하는 대신 Stream 기반으로 읽고 사용 후 자원을 정리하는 구조가 적용되었습니다.",
      "Excel에 삽입하기 전에 이미지를 400px 기준으로 사전 축소해 고해상도 원본이 그대로 시트에 들어가지 않도록 처리했습니다.",
      "문서 단위를 맞추고 셀 내 다중 이미지를 슬롯 영역으로 나누어 비율 유지 및 중앙 정렬이 되도록 배치 로직을 반영했습니다.",
    ],
    system: [
      { label: "조건 확인", detail: "4,500px+·약 3.6MB 다중 이미지 Export 오류 조건" },
      { label: "사전 축소", detail: "Excel 삽입 전 400px 기준 이미지 리사이징" },
      { label: "자원 정리", detail: "Stream 기반 로드 및 사용 후 해제 처리" },
      { label: "배치 정렬", detail: "셀 내 다중 이미지 슬롯 분할 및 비율·중앙 정렬" },
      { label: "결과 확인", detail: "Excel 파일 출력 및 셀 내 이미지 표시 확인" },
    ],
    verification: [
      "기록 및 코드 기준 4,500px 이상·약 3.6MB 이미지 조건에 대한 400px 사전 축소, Stream 로드·자원 정리, 셀 내 다중 이미지 슬롯 배치가 적용된 것을 확인했습니다.",
      "생성된 Excel 출력 파일에서 셀 내 다중 이미지의 위치·비율·여백 표시 상태를 확인했습니다.",
    ],
    limits: [
      "세부 알고리즘(DPI·문서 단위 변환 및 자원 해제 코드)의 본인 직접 작성과 AI 도구 활용 분담 비율은 별도로 확인되지 않습니다.",
      "처리 시간, 메모리 사용량, 출력 파일 용량의 변경 전후 정량 수치는 별도로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "consumer-review-dashboard",
    projectKind: "산학 프로젝트",
    verificationScope: "산학 협력 · 리뷰 분류와 시각화",
    title: "소비자 리뷰 분석 대시보드",
    period: "2023.03 — 2024.03",
    role: "리뷰 분류 · 차트 구현 및 탭 전환 오류 수정 참여",
    context: "대학 재학 중 참여한 산학 협력 과제",
    stack: ["Django", "JavaScript", "D3.js", "Chart.js", "SQL"],
    summary:
      "리뷰에서 자주 언급된 표현을 긍정과 부정으로 나눠, 소비자가 무엇을 좋아하고 어디에 불만을 느꼈는지 비교할 수 있게 했습니다.",
    tier: "supporting",
    links: [
      {
        label: "GitHub 저장소 (Voc-labeling)",
        href: "https://github.com/K-im-jinwoo/Voc-labeling",
        external: true,
      },
    ],
    snapshot: {
      problem:
        "같은 단어가 칭찬과 불만에 모두 쓰여서 등장 횟수만 보고는 소비자의 반응을 알기 어려웠습니다.",
      role:
        "리뷰를 읽고 분류 기준에 따라 표시했습니다. 분석 화면을 만들고 탭을 바꿀 때 차트가 겹치는 문제를 고치는 일에도 참여했습니다.",
      change:
        "자주 나온 단어를 먼저 살펴본 뒤 긍정 의견과 부정 의견에서 각각 어떤 단어가 두드러지는지 비교할 수 있습니다.",
      scope:
        "분류한 리뷰를 바탕으로 주요 표현, 항목별 비중과 건수를 보여 주는 화면을 다뤘습니다.",
    },
    comparison: {
      before: [
        "어떤 의견이 많은지 알아보려면 분류한 리뷰를 항목별로 다시 훑었습니다.",
        "분석 탭을 오가면 앞서 본 그림이 남아 새 결과와 겹쳤습니다.",
      ],
      after: [
        "전체 분포를 차트로 살핀 뒤 긍정과 부정에서 자주 나온 표현을 나란히 비교합니다.",
        "다시 연 탭에서도 현재 선택한 결과만 읽을 수 있습니다.",
      ],
    },
    discovery:
      "탭을 다시 열 때 워드클라우드를 새로 그렸지만, 앞서 그린 SVG가 같은 영역에 남아 있었습니다. 데이터를 다시 불러와도 이전 그림은 사라지지 않았습니다.",
    decisions: [
      "자주 등장하는 표현은 워드클라우드로 강조하고, 항목별 비중과 건수는 도넛 차트와 바 차트로 나눠 비교 기준을 분명히 했습니다.",
      "같은 표현이라도 평가가 달라질 수 있어 긍정·부정 트리맵을 따로 구성했습니다. 각 영역의 크기로 어떤 표현이 많이 나왔는지 비교합니다.",
      "탭 전환 때마다 그림이 쌓이지 않도록 워드클라우드를 그리기 전에 기존 SVG를 제거했습니다.",
    ],
    system: [
      { label: "리뷰 분류", detail: "소비자 리뷰를 읽고 기준에 맞춰 라벨 부여" },
      { label: "분포 비교", detail: "도넛·바 차트로 항목별 비중과 건수 표시" },
      { label: "표현 비교", detail: "워드클라우드와 긍정·부정 트리맵으로 주요 단어 표시" },
      { label: "탭 전환", detail: "clearWordCloud에서 svg.remove()로 기존 그림을 지운 뒤 다시 그리기" },
    ],
    verification: [
      "2023.03~2024.03 사이 프로젝트 저장소에서 제 계정에 귀속된 커밋은 106개입니다.",
      "시각화 코드에서 워드클라우드, 도넛·바 차트, 긍정·부정 트리맵과 기존 SVG를 제거하는 처리를 확인했습니다.",
    ],
    limits: [
      "리뷰 약 3~4만 건 라벨링과 사내 서버 이관·담당자 시연은 저장소 밖에서 직접 참여한 경험을 기준으로 적었습니다.",
      "분류자 간 일치율과 이관 후 사용 빈도는 따로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "wiki-knowledge-system",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 실사용",
    title: "LLM WIKI — 대화로 찾고 남기는 업무 기록",
    period: "2026.07 — 현재",
    role: "검색·기록 기준 설정 · 저장 위치 지정 · 답변과 저장 결과 확인",
    context: "개인 업무 기록 검색과 할 일 정리",
    stack: ["Telegram", "Slack", "Hermes Agent", "Python", "Git", "YAML", "Obsidian", "Markdown"],
    summary:
      "지난 작업을 메신저에서 물어보면 답과 근거 문서를 함께 찾을 수 있습니다. 대화 중에 떠오른 내용은 저장해 달라는 말 한마디로 남깁니다.",
    tier: "featured",
    snapshot: {
      problem:
        "기록할 때마다 분류할 폴더를 골라야 했고, 나중에는 어디에 적었는지 잊어 같은 자료를 다시 찾곤 했습니다.",
      role:
        "제가 자주 놓치는 기록을 기준으로 메모를 모을 곳을 정했습니다. 답변이 원문과 맞는지, 요청한 메모가 한 번만 저장되는지 확인했습니다.",
      change:
        "작업을 멈추고 문서를 정리할 필요 없이 대화창에서 바로 메모하고, 나중에 질문으로 다시 찾습니다.",
      scope:
        "지난 결정을 찾아보거나 할 일의 순서를 정하고, 새 메모를 남기거나 기존 문서를 고칠 수 있습니다.",
    },
    comparison: {
      before: [
        "이전 결정의 근거를 찾으려면 기억나는 단어로 후보 문서를 하나씩 열었습니다.",
        "짧은 메모도 저장 위치를 정하고 문서를 열어 직접 적었습니다.",
      ],
      after: [
        "답변에 표시된 출처를 열어 앞뒤 맥락을 확인하고 후속 질문을 이어갑니다.",
        "일반 메모는 저장을 요청하면 지정한 Inbox에 한 번만 기록됩니다.",
      ],
    },
    discovery:
      "키워드만으로 요청을 나누면 ‘그 내용을 기록해 줘’처럼 앞선 대화를 가리키는 요청에서 대상을 놓치기 쉬웠습니다. 또 문서 동기화가 늦으면 과거 기록을 정확히 찾아도 지금 상황과 다른 답이 될 수 있었습니다.",
    decisions: [
      "후속 질문의 맥락을 유지하도록 대표 에이전트가 대화를 맡고, 조회·계획·기록은 각 역할에 필요한 도구로 처리합니다.",
      "문서가 오래됐을 때 과거 기록을 현재 사실로 단정하지 않도록 동기화 상태를 먼저 확인합니다. 근거가 필요한 답에는 출처와 동기화 시각을 표시하고 기본 추천은 짧게 제시합니다.",
      "명시적으로 저장을 요청한 일반 메모는 추가 승인 없이 한 번 저장합니다. 기존 문서는 잘못 고치면 다른 기록에도 영향을 주므로 변경 경로와 파일 수를 제한했습니다.",
    ],
    architecture: {
      title: "Hermes의 역할 분담과 문서 변경 절차",
      inputFlowLabel: "요청과 대화 맥락 확인",
      curationFlowLabel: "기존 문서를 변경할 때",
      outputFlowLabel: "저장 결과 확인",
      inputs: [
        { label: "메신저", detail: "Telegram·Slack에서 질문, 계획, 메모 요청" },
        { label: "작업 기록", detail: "WIKI Capture Skill로 남긴 작업 내역과 Markdown 문서" },
      ],
      router: {
        label: "Hermes 대표 에이전트",
        detail: "앞선 대화와 요청 목적에 따라 조회·계획·기록 역할에 작업 배분",
      },
      branches: [
        {
          label: "검색과 계획",
          steps: [
            { label: "조회 역할", detail: "문서와 할 일을 검색하고 관련 본문 읽기" },
            { label: "최신 여부 확인", detail: "동기화 실패 또는 노후 시 현재 사실에 대한 답변 제한" },
            { label: "계획 역할", detail: "할 일을 바탕으로 다음 작업과 순서 추천" },
          ],
        },
        {
          label: "새 메모와 기존 문서 구분",
          steps: [
            { label: "기록 역할", detail: "대화에서 남길 내용과 저장 대상 구분" },
            { label: "일반 메모", detail: "명시적 저장 요청은 추가 승인 없이 Inbox에 1회 저장" },
            { label: "기존 문서", detail: "apply_wiki_change로 wiki/ 하위 최대 3개 파일만 변경" },
          ],
        },
      ],
      curation: [
        { label: "형식 검사", detail: "대상 경로와 문서의 YAML 형식 검증" },
        { label: "변경 복구", detail: "Git push 실패 시 변경 사항 롤백" },
      ],
      knowledgeBase: {
        label: "Obsidian Markdown WIKI",
        detail: "조회에 쓰는 원문과 새로 수집한 Inbox 메모 관리",
      },
    },
    verification: [
      "Telegram과 Slack을 지원하며, 대표 에이전트 1개와 전문 역할 3개로 요청을 처리합니다.",
      "기존 문서 변경 코드에서 wiki/ 경로 제한, 최대 3개 파일 검사, YAML 검증과 Git push 실패 시 복구 절차를 확인했습니다.",
    ],
    limits: [
      "저는 기록 방식과 저장 위치를 정하고 실사용 결과를 확인했습니다. Hermes 연동 코드와 테스트는 AI 코딩 도구가 작성했습니다.",
      "개인 문서와 대화를 기준으로 사용했습니다. 검색 정확도와 작업 시간 변화는 별도로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "toki-status-tray",
    projectKind: "개인 프로젝트",
    verificationScope: "Windows 설치 확인 · v0.1.3",
    title: "Toki — AI 코딩 도구의 작업 상태와 남은 사용량",
    period: "2026.11",
    role: "작업 상태와 한도 표시 기준 정의 · Windows 설치본 확인",
    context: "macOS 메뉴 막대와 Windows 시스템 트레이에서 쓰는 앱",
    stack: ["Tauri v2", "Rust", "React", "TypeScript", "SQLite"],
    summary:
      "여러 AI 도구의 창을 번갈아 열지 않아도, 화면 한쪽의 아이콘을 보면 제 답을 기다리는 작업이 있는지 알 수 있습니다.",
    tier: "supporting",
    links: [
      {
        label: "GitHub 저장소",
        href: "https://github.com/K-im-jinwoo/toki",
        external: true,
      },
      {
        label: "v0.1.4 릴리즈 보기",
        href: "https://github.com/K-im-jinwoo/toki/releases/tag/v0.1.4",
        external: true,
      },
    ],
    visuals: [
      {
        src: "/evidence/toki-panel-v013.png",
        alt: "세 코딩 도구의 상태와 Antigravity의 Gemini·3P 잔여량을 함께 보여 주는 Toki 예시 화면",
        title: "도구별 작업 상태와 남은 한도 (v0.1.3 예시 데이터)",
        caption:
          "각 도구의 작업 상태와 한도 갱신 시각을 보여 줍니다. Antigravity는 Gemini와 3P 한도를 나눠 표시합니다.",
      },
    ],
    snapshot: {
      problem:
        "여러 창에서 작업을 동시에 진행하면 어느 도구가 제 답을 기다리는지 한눈에 알기 어려웠습니다.",
      role:
        "입력 요청을 가장 먼저 알리도록 표시 기준을 정하고, Windows에 설치해 여러 도구의 상태와 남은 사용량이 함께 보이는지 확인했습니다.",
      change:
        "아이콘이 바뀌면 어느 작업이 응답을 기다리는지 확인하고, 사용량이 부족할 때는 계속 쓸 수 있는 도구를 찾습니다.",
      scope:
        "Codex, Antigravity, Claude Code의 작업 목록과 남은 사용량, 한도가 다시 채워지는 시각을 한 화면에서 봅니다.",
    },
    comparison: {
      before: [
        "작업 중인지 답을 기다리는지 확인하려고 각 도구의 창을 열었습니다.",
        "한 종류의 한도만 부족해도 다른 종류까지 모두 소진된 것처럼 보였습니다.",
      ],
      after: [
        "입력 요청이 있으면 실행 중인 다른 작업보다 먼저 아이콘에 표시됩니다.",
        "모델별 잔여량을 비교해 같은 도구에서 계속 작업할 수 있는지 판단합니다.",
      ],
    },
    discovery:
      "Antigravity의 SQLite 대화 상태와 훅이 전하는 상태는 갱신 시점이 달랐습니다. 뒤늦게 도착한 기록이 종료된 대화를 다시 실행 중으로 표시할 수 있었습니다. 한도 역시 고정된 항목만 읽으면 새로 추가된 모델 그룹을 놓쳤습니다.",
    decisions: [
      "같은 대화의 상태만 비교하도록 대화 ID로 연결하고 최신 관측값을 우선했습니다. 종료 표시가 있는 대화는 훅이 다시 활성화하지 못하게 했습니다.",
      "도구 업데이트로 항목 이름이 바뀌어도 유효한 한도를 찾도록 quota·rate_limits·quotas 안의 항목을 순회하고 그룹명으로 묶었습니다.",
      "한 모델의 한도가 낮아도 다른 모델을 쓸 수 있습니다. 개별 한도 알림과 도구 전체의 소진 판정을 분리해 남은 선택지를 보여 줍니다.",
    ],
    architecture: {
      title: "세션 상태 병합과 사용 한도 판정",
      inputFlowLabel: "도구별 상태와 한도 수집",
      curationFlowLabel: "표시 상태와 알림 결정",
      outputFlowLabel: "아이콘과 상세 화면 갱신",
      inputs: [
        { label: "Codex·Claude Code", detail: "Codex 실행 로그와 Claude Code 세션 기록·statusLine 훅 읽기" },
        { label: "Antigravity", detail: "읽기 전용 SQLite에서 대화 상태만 조회하고 사용 한도는 statusLine 훅에서 수집" },
      ],
      router: {
        label: "공통 형식으로 정규화",
        detail: "도구별 세션과 사용 한도를 ToolSnapshot에 모아 상태 판정에 사용",
      },
      branches: [
        {
          label: "Antigravity 대화 상태",
          steps: [
            { label: "대화 식별", detail: "conversation_id 또는 session_id로 훅과 대화 기록 연결" },
            { label: "종료 상태 확인", detail: "killed로 표시된 대화는 목록과 훅 병합 대상에서 제외" },
            { label: "관측 시각 비교", detail: "같은 대화에서 훅 시각이 기존 기록과 같거나 더 최신이면 상태 갱신" },
          ],
        },
        {
          label: "사용 한도 그룹별 판정",
          steps: [
            { label: "그룹별 표시", detail: "Gemini·3P처럼 이름이 다른 한도를 구분하고 그룹 안의 항목은 2열로 배치" },
            { label: "도구별 소진", detail: "공통 한도가 있으면 이를 기준으로 판정하고, 이름이 있는 풀만 있으면 각 풀의 잔여량 확인" },
            { label: "전체 소진", detail: "설치된 모든 도구가 소진 상태일 때만 Exhausted 후보로 판정" },
          ],
        },
      ],
      curation: [
        { label: "마스코트 우선순위", detail: "Alert > Sprint > Run > Exhausted > Idle > Sleep" },
        { label: "잔여량 알림", detail: "개별 한도가 설정한 임계치 이하로 내려가면 해당 그룹명을 포함해 알림" },
      ],
      knowledgeBase: {
        label: "메뉴 막대·시스템 트레이",
        detail: "아이콘으로 우선순위가 가장 높은 상태를 알리고 상세 화면에서 세션과 남은 한도 표시",
      },
    },
    verification: [
      "v0.1.4에서는 Gemini·3P처럼 이름이 있는 풀만 쓰는 경우 모든 풀에 잔여량 5% 이하인 항목이 하나 이상 있어야 도구의 한도가 소진됐다고 판정합니다.",
      "앱 시작 시 기존에 설정한 Toki 훅 스크립트를 복원하고 Windows 구형 명령의 따옴표 오류를 교정합니다.",
      "v0.1.4에는 Rust 테스트 34개가 있습니다. 종료된 대화의 재활성화 방지와 일부 풀만 소진된 경우를 포함합니다.",
      "릴리즈 빌드는 macOS Apple Silicon·Intel, Windows, Ubuntu의 4개 환경으로 구성했습니다.",
    ],
    limits: [
      "저는 표시 기준을 정하고 Windows에서 v0.1.3 설치본을 확인했습니다. 수집기와 화면, 테스트 구현은 AI 코딩 도구가 맡았습니다.",
      "v0.1.4의 판정 기준은 코드와 테스트 정의에서 확인했습니다. 각 운영체제의 설치 결과와는 구분했습니다.",
    ],
    metrics: [],
  },
  {
    slug: "porta-mobile-remote",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 사용 · Mac과 iPhone",
    title: "Porta — 휴대폰에서 이어가는 AI 개발 작업",
    period: "2026.11 — 2026.12",
    role: "모바일 작업 범위와 연결 방식 결정 · 원격 조회와 승인 확인",
    context: "개인 네트워크에서 Mac의 작업을 이어가는 모바일 웹앱",
    stack: ["Python", "aiohttp", "xterm.js", "Herdr", "Tailscale", "macOS LaunchAgent"],
    summary:
      "외출 중에 AI가 승인을 요청해도 자리로 돌아올 필요가 없습니다. 휴대폰에서 바뀐 내용을 확인하고 승인하거나 수정할 점을 바로 알려 줍니다.",
    tier: "featured",
    visuals: [
      {
        src: "/evidence/porta-agents.png",
        alt: "작업 중이거나 승인을 기다리는 AI 작업을 구분한 초기 목록 화면",
        title: "에이전트 작업 목록 (초기 예시 화면)",
        caption:
          "초기 화면에서는 상태별 건수와 승인 요청을 모아 봤습니다. 12월에는 일반 터미널 작업도 같은 목록에서 열 수 있도록 패널 탭으로 확장했습니다.",
      },
      {
        src: "/evidence/porta-output-approval.png",
        alt: "현재 화면 출력과 y, n, Enter 승인 키를 함께 보여 주는 모바일 화면",
        title: "현재 출력과 승인 키 (예시 화면)",
        caption:
          "최근 출력 전체를 읽을 수 없을 때는 지금 보이는 화면을 표시합니다. 요청을 읽고 아래의 단축 키로 응답합니다.",
      },
      {
        src: "/evidence/porta-chat-markdown.png",
        alt: "대화에 포함된 표와 코드 블록을 휴대폰에서 읽는 화면",
        title: "대화 기록과 추가 요청 (예시 화면)",
        caption:
          "대화 기록은 읽기 전용으로 열고 새 요청은 아래 입력창에서 선택한 작업으로 보냅니다.",
      },
      {
        src: "/evidence/porta-terminal.png",
        alt: "선택한 작업의 터미널에 연결해 명령과 결과를 확인하는 화면",
        title: "터미널 연결 (예시 화면)",
        caption:
          "대상을 고른 뒤 연결 버튼을 누릅니다. 다른 기기가 이미 연결돼 있으면 사용자가 연결을 넘겨받을지 결정합니다.",
      },
    ],
    snapshot: {
      problem:
        "Mac에서 시작한 작업이 제 답을 기다리면, 밖에서는 무엇을 승인해야 하는지 살펴볼 방법이 없었습니다.",
      role:
        "이동 중에 꼭 필요한 조회와 승인 절차를 정했습니다. 휴대폰에서 작업을 열어 보고 선택한 작업에 답이 전달되는지 확인했습니다.",
      change:
        "알림에서 해당 작업을 열고 대화와 변경 내용을 읽은 뒤, 같은 자리에서 다음 지시를 보냅니다.",
      scope:
        "기존 작업에 답하거나 새 작업을 시작할 수 있습니다. 명령을 직접 입력할 때만 해당 작업의 터미널에 연결합니다.",
    },
    comparison: {
      before: [
        "밖에서 승인 요청을 확인하려면 Mac으로 돌아가 해당 작업 창을 찾아야 했습니다.",
        "실행 중인 작업의 최근 출력을 읽지 못하면 어디까지 진행했는지 파악하기 어려웠습니다.",
      ],
      after: [
        "휴대폰의 알림에서 승인 대기 작업을 열고 파일 변경 내역을 검토한 뒤 응답합니다.",
        "최근 기록을 가져오지 못하는 동안에도 현재 화면에 보이는 내용으로 진행 상황을 확인합니다.",
      ],
    },
    discovery:
      "대화 로그가 없는 경우와 실행 중인 세션의 최근 출력을 읽지 못하는 경우는 원인이 달랐습니다. 전자는 대화 기록을 연결할 수 없는 문제였고, 후자는 Herdr가 출력 조회에 agent_not_idle을 반환하는 문제였습니다. 내용을 보려고 매번 터미널에 연결하면 기존 연결이나 화면 크기까지 바뀔 수 있었습니다.",
    decisions: [
      "단순 조회가 실행 중인 작업에 영향을 주지 않도록 대화는 로컬 로그에서 읽고, 프롬프트와 승인 키는 Herdr로 전달합니다.",
      "대화 로그를 지원하지 않으면 출력 화면으로 전환합니다. 출력 조회는 최근 기록을 우선하고, 작업이 실행 중이라 읽지 못할 때만 visible로 다시 요청합니다.",
      "기존 연결을 실수로 빼앗지 않도록 최초 연결과 연결 인수에 각각 버튼을 뒀습니다. 연결이 끊기면 인수 옵션 없이 최대 45초 동안 재연결을 시도합니다.",
      "개인 기기끼리 접속할 수 있도록 Mac에서 서버를 실행하고 Tailscale HTTPS로 연결했습니다. LaunchAgent가 로그인 때 서버를 시작하고 실행 상태를 유지합니다.",
    ],
    architecture: {
      title: "모바일 조회와 Herdr 작업 제어",
      inputFlowLabel: "개인망 HTTPS 접속과 로컬 소켓 통신",
      curationFlowLabel: "작업 상태 갱신",
      outputFlowLabel: "선택한 작업으로 이동",
      inputs: [
        { label: "모바일 화면", detail: "패널·채팅·터미널·알림 4탭에서 에이전트와 셸 작업 선택" },
        { label: "Mac의 작업 정보", detail: "Herdr Unix 소켓과 Codex·Antigravity 대화 로그" },
      ],
      router: {
        label: "Mac의 aiohttp 서버",
        detail: "보호된 요청은 세션 쿠키 또는 Bearer 토큰으로 인증하고 인증 실패 시 401 반환",
      },
      branches: [
        {
          label: "대화와 출력 조회",
          steps: [
            { label: "대화 로그", detail: "읽기 전용 마크다운 대화를 표시하고 미지원 시 출력 뷰로 전환" },
            { label: "최근 출력", detail: "에이전트는 agent.read, 셸은 pane.read로 recent_unwrapped 요청" },
            { label: "현재 화면", detail: "agent_not_idle 또는 pane_not_idle이면 줄 수 제한을 빼고 visible로 재조회" },
          ],
        },
        {
          label: "승인과 터미널 제어",
          steps: [
            { label: "변경 검토", detail: "Git Diff에서 변경 파일과 수정 내용 확인" },
            { label: "응답 전달", detail: "선택한 작업에 프롬프트 또는 y/n/Enter 등 입력 전송" },
            { label: "터미널 연결", detail: "대상 터미널 ID를 확인하고 수동 연결, 충돌 시 별도 인수 버튼 표시" },
          ],
        },
      ],
      curation: [
        { label: "화면 갱신", detail: "WebSocket으로 작업 목록과 상태 변경 전달" },
        { label: "알림함", detail: "승인 대기와 완료 내역을 모으고 선택에 따라 ntfy 또는 Telegram으로 전송" },
      ],
      knowledgeBase: {
        label: "Herdr 패널",
        detail: "같은 작업의 대화, 출력, 변경 파일과 터미널을 오가며 후속 작업 진행",
      },
    },
    verification: [
      "2026년 12월 v3에서 에이전트 목록을 셸까지 포함하는 패널 탭으로 확장하고 패널 이름 변경과 닫기를 추가했습니다.",
      "새 프로필을 워크스페이스·탭·분할 화면에서 실행할 수 있습니다. 격리된 Herdr 환경을 쓰는 테스트에 세 가지 실행 위치가 포함됩니다.",
      "12월 10일 커밋 기준으로 Python 테스트 90개와 JavaScript 테스트 10개를 정의했습니다. Python 테스트 중 4개는 격리 Herdr E2E 테스트입니다.",
    ],
    limits: [
      "저는 모바일 사용 절차와 자체 호스팅 요건을 정하고 동작을 확인했습니다. 서버와 화면 구현, 테스트 작성은 AI 코딩 도구가 맡았습니다.",
      "개인 Tailscale 네트워크에서 사용한 구성입니다. 외부 알림은 별도 연동이 필요하며 상시 가동률은 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "market-research-agent",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 실험 · 시세 조회 전용",
    title: "시장 리서치 — 조회 시각과 함께 보는 주가와 거래량",
    period: "2026.09 — 현재",
    role: "시세 기준 시각과 응답 방식 정의 · 초기 메시지 수신 확인",
    context: "메신저에서 국내 주식의 현재가와 거래량을 조회하는 개인 도구",
    stack: ["Python", "Hermes Agent", "Toss REST API", "Shell", "Telegram", "Slack"],
    summary:
      "지난 보고서에 적힌 가격과 방금 조회한 시세를 구분할 수 있도록, 현재가와 거래량을 조회 시각과 함께 한 답변에 담았습니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "가격 옆에 기준 시각이 없으면 지난 종가를 현재가로 오해하기 쉬웠습니다. 조회 중간에도 알림이 와서 최종 결과를 다시 찾아야 했습니다.",
      role:
        "어느 시점의 가격인지, 최근 거래량이 평소의 몇 배인지 한 번에 읽을 수 있도록 답변 형식을 정하고 초기 수신 결과를 확인했습니다.",
      change:
        "메신저에 종목을 적어 보내고, 조회가 끝나면 가격과 최근 거래량의 변화를 한 메시지에서 확인합니다.",
      scope:
        "국내 주식 1~5개 종목을 한 번에 조회합니다. 아직 끝나지 않은 1분은 거래량 비교에서 제외합니다.",
    },
    comparison: {
      before: [
        "가격이 언제 조회된 값인지 알아보려면 저장된 보고서와 시세 화면을 대조했습니다.",
        "진행 알림을 받은 뒤 결과 메시지가 올 때까지 대화창을 다시 확인했습니다.",
      ],
      after: [
        "시세에 붙은 관측 시각과 출처를 보고 저장된 종가와 구분합니다.",
        "조회가 끝나면 여러 종목의 현재가와 거래량 배율을 한 답변에서 비교합니다.",
      ],
    },
    discovery:
      "초기 Telegram 연동에서 다른 에이전트에 조회를 비동기로 맡기면 진행 안내와 최종 답변이 따로 도착했습니다. 조회를 시작한 시각만 기록하면 응답이 늦게 도착했을 때 실제로 가격을 확인한 시점도 알기 어려웠습니다.",
    decisions: [
      "요청한 종목을 한 묶음으로 동기 호출해 결과를 기다린 뒤 한 번만 답합니다. 시간 초과나 빈 응답은 조회 실패로 처리해 저장된 종가로 빈칸을 채우지 않습니다.",
      "시세 요청을 보낸 시각과 응답을 받은 시각을 구분하고, 가격의 신선도를 판단할 때는 제공처의 시각도 확인합니다.",
      "진행 중인 봉은 거래량이 계속 달라지므로 최근 완성 1분봉을 씁니다. 일시적으로 거래가 몰린 한 구간의 영향을 줄이기 위해 직전 20개 거래량의 중앙값과 비교합니다.",
      "시세를 읽는 역할에 필요한 권한만 주도록 조회 전담 프로필을 분리했습니다. 주문과 계좌·보유 내역 접근은 이 프로필에서 금지합니다.",
    ],
    system: [
      { label: "종목 검사", detail: "stock-cio가 받은 1~5개 종목을 6자리 영문 대문자·숫자 코드로 검증" },
      { label: "동기 브리지", detail: "stock-live-market 호출에 전체 제한 65초, 실행 예산 55초, 최대 6턴 적용" },
      { label: "시세 조회", detail: "Toss API에서 현재가와 기본 1분봉 30개를 조회하고 응답 완료 시각 기록" },
      { label: "결과 반환", detail: "완성 봉으로 계산한 거래량 배율, 현재가, 관측 시각, 신선도와 출처를 최종 답변에 반영" },
    ],
    verification: [
      "완성 봉이 최소 21개이고 비교 기준이 0보다 클 때 배율을 계산합니다. 최근 거래량이 직전 20개 중앙값의 3배 이상이면 경고합니다.",
      "관련 테스트 정의는 총 24개입니다. Hermes 설정·동기 브리지 8개와 Toss 시세·거래량 처리 16개에 응답 시각과 미완성 봉 제외 검사가 포함됩니다.",
      "초기 Telegram 연동에 동기 브리지를 사용했고, 2026년 12월에는 대표 에이전트의 응답 지침과 정기 보고서 전달 설정에 Slack 전환을 반영했습니다.",
    ],
    limits: [
      "저는 조회 조건과 응답 형식을 정하고 초기 Telegram 수신을 확인했습니다. 프로필과 조회 코드, 테스트는 AI 코딩 도구가 작성했습니다.",
      "조회 전용 범위는 stock-live-market 프로필에 한정합니다. Slack 실수신과 장기 전송 성공률은 별도로 검증하지 않았습니다.",
    ],
    metrics: [],
  },
];

export const featuredProjects = projects.filter(
  (project) => project.tier === "featured",
);
export const additionalProjects = projects.filter(
  (project) => project.tier === "supporting",
);

export const roleTracks: RoleTrack[] = [
  {
    id: "business-system",
    label: "업무 시스템·기업용",
    description:
      "QMS·학사 시스템의 권한과 승인 처리, 생산 현황 조회와 Excel 이미지 출력 개선 사례를 모았습니다.",
    slugs: [
      "qms-approval-system",
      "academic-transfer-workflow",
      "production-quality-dashboard",
      "excel-export-optimization",
      "consumer-review-dashboard",
    ],
  },
  {
    id: "ax-automation",
    label: "AX·AI 업무 자동화",
    description:
      "LLM WIKI로 지난 기록을 찾고 Porta로 원격 작업을 승인하는 방법부터 업무 화면과 운영 시스템을 연동한 사례까지 소개합니다.",
    slugs: [
      "wiki-knowledge-system",
      "porta-mobile-remote",
      "qms-approval-system",
      "production-quality-dashboard",
      "toki-status-tray",
    ],
  },
  {
    id: "agent-tools",
    label: "에이전트 도구·AI 개발 지원",
    description:
      "여러 AI 코딩 도구 상태·한도를 모은 Toki와 모바일 원격 확인·승인 웹앱 Porta를 앞에 두고, 기록을 검색하고 메모를 남기는 LLM WIKI로 연결했습니다.",
    slugs: [
      "toki-status-tray",
      "porta-mobile-remote",
      "wiki-knowledge-system",
      "market-research-agent",
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsForTrack(
  trackId: Exclude<RoleTrackId, "all">,
): Project[] {
  const track = roleTracks.find(({ id }) => id === trackId);
  if (!track) return projects;
  return track.slugs
    .map((slug) => getProjectBySlug(slug))
    .filter((project): project is Project => Boolean(project));
}
