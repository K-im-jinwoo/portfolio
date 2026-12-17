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
    period: "2024.07 — 2026.01",
    role: "학적 조회·전과 처리 화면 개발 및 유지보수 · 입학전형 확정 절차 적용",
    context: "대학 학사·입학 담당자가 사용하는 업무 화면",
    stack: ["C#", "ASP.NET WebForms", "DevExpress", "MSSQL 연동"],
    summary:
      "학생 한 명의 학적과 성적, 장학 내역을 한 화면에서 찾아볼 수 있게 했습니다. 전과와 입학 업무에서는 처리 단계에 따라 고칠 수 있는 항목을 구분했습니다.",
    tier: "featured",
    snapshot: {
      problem:
        "학생 정보를 확인하려면 여러 화면을 오가야 했습니다. 전과 신청이나 입학전형 결과를 수정할 때는 이미 확정된 자료인지도 따로 살펴야 했습니다.",
      role:
        "학생 정보를 모아 보는 화면과 전과 신청부터 승인까지의 업무 화면을 개발했습니다. 입학전형 화면에는 결과를 확정하면 수정을 막는 규칙을 적용했습니다.",
      change:
        "담당자는 학생을 한 번 선택한 뒤 필요한 내역을 탭으로 바꿔 봅니다. 전과를 최종 승인하면 학적에도 반영됩니다.",
      scope:
        "학적 조회와 전과 처리, 실기고사 배점 일괄 등록, 신입학·편입학 전형 결과 확정을 다뤘습니다.",
    },
    comparison: {
      before: [
        "한 학생의 성적과 등록 내역을 대조하려면 각각의 조회 화면을 찾아야 했습니다.",
        "실기고사 배점을 반복해서 입력하고 전형별로 수정 가능한 상태인지 확인해야 했습니다.",
      ],
      after: [
        "통합학적조회 20개 탭에서 같은 학생의 기록을 항목별로 확인합니다.",
        "배점은 Excel 파일로 한꺼번에 등록하고, 전형 결과를 확정하면 화면에서 수정을 제한합니다.",
      ],
    },
    discovery:
      "전과 신청을 접수한 뒤에도 담당자는 결과를 입력해야 합니다. 접수 여부만 보고 화면 전체를 잠그면 다음 단계까지 막힙니다. 신청 내용 수정과 결과 등록, 최종 승인을 구분해 각각 허용할 시점을 정해야 했습니다.",
    decisions: [
      "학적·성적·장학처럼 조회 항목이 많은 화면에서는 선택한 탭의 UserControl만 호출해 지금 필요한 자료를 조회하도록 했습니다.",
      "전과 신청 상태와 확정 여부를 함께 확인해 수정·삭제·결과 입력을 각각 제어했습니다. 학적이 너무 일찍 바뀌지 않도록 학적 반영 서비스는 최종 승인 시 호출합니다.",
      "실기고사 배점표를 다시 입력하는 수고를 덜기 위해 Excel 일괄 등록을 연결했습니다. 전형마다 확정 이후 수정 규칙이 달라지지 않도록 신입학과 편입학 화면에 같은 처리 방식을 적용했습니다.",
    ],
    system: [
      { label: "통합학적조회", detail: "기본 정보·학적변동·성적·등록·장학·졸업요건·자격증·외국어 등 활성 탭에 따라 조회 분기" },
      { label: "전과 처리", detail: "신청·접수·확정/출력·접수 처리·명단 조회·결과 등록·승인 처리의 7개 탭에서 상태별 동작 제어" },
      { label: "실기고사 배점", detail: "Excel로 받은 배점을 WebMethod에서 기존 MSSQL 저장 프로시저로 전달해 일괄 등록" },
      { label: "입학전형 확정", detail: "전형별 확정 상태를 확인하고 확정한 자료의 수정 제한" },
    ],
    verification: [
      "2024-07-16부터 2026-01-08까지 학사·입학 두 저장소에서 제가 작성한 커밋은 합산 982개이며, 병합을 제외하면 642개입니다.",
      "2025년 2~3월에 신입학 16개와 편입학 7개, 총 23개 전형 화면에 공통 확정 처리와 수정 제한을 집중적으로 반영했습니다.",
      "실제 운영 시스템에서 전과 최종 승인과 학적 반영을 연결하고 통합학적조회 20개 탭을 적용했습니다.",
    ],
    limits: [
      "기존 업무 서비스와 DB 프로시저를 연동했습니다. 프로시저는 직접 작성하지 않았고 제 .sql 커밋은 0건입니다.",
      "과거 작업에서 AI 코딩 도구가 맡은 비중은 구분하기 어렵습니다. 처리 시간과 입력 오류율의 변화는 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "qms-approval-system",
    projectKind: "업무 프로젝트",
    verificationScope: "실제 운영 시스템",
    title: "QMS 검사·승인 업무 시스템",
    period: "2025.08.14 — 2026.04.02",
    role: "검사·승인 화면 개발과 유지보수 · 사진을 포함한 Excel 내보내기 구현",
    context: "품질 검사 결과를 기록하고 검토·승인하는 웹 시스템",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "DevExtreme",
      "TanStack Query",
      "ExcelJS",
      "MSSQL 연동",
    ],
    summary:
      "검사 결과를 열면 담당자가 지금 승인할 수 있는 항목을 바로 알아볼 수 있습니다. 검사 사진도 결과표와 함께 Excel 파일로 내보낼 수 있게 했습니다.",
    tier: "featured",
    snapshot: {
      problem:
        "같은 검사 결과를 보더라도 담당자의 권한과 검토 단계에 따라 승인할 수 있는 항목이 달랐습니다.",
      role:
        "검사 결과 입력과 승인 화면을 개발하고, 담당자 권한에 따라 승인 버튼을 제어했습니다. 사진이 들어간 결과표를 내보내는 기능도 직접 구현했습니다.",
      change:
        "지금 처리할 수 있는 승인 버튼만 활성화됩니다. 저장하면 목록과 승인 상태가 함께 갱신돼 다음에 할 일을 확인할 수 있습니다.",
      scope:
        "검사 결과 입력과 판정, 검토·승인, 설비 점검계획 수정, 사진을 포함한 검사표 출력까지 다뤘습니다.",
    },
    comparison: {
      before: [
        "승인하려면 검사 종류와 현재 단계, 담당자 권한을 각각 대조해야 했습니다.",
        "설비 점검계획을 여러 번 고치면 처음 값으로 되돌린 항목과 바뀐 항목을 구별하기 어려웠습니다.",
      ],
      after: [
        "검사 결과를 검토한 자리에서 본인이 맡은 단계만 승인하고 처리 결과를 확인합니다.",
        "점검계획은 원본과 비교해 최종적으로 달라진 값만 저장합니다.",
      ],
    },
    discovery:
      "일반 검사와 QC 검사는 승인 대상과 권한을 조회하는 경로가 달랐습니다. 저장 뒤 목록만 갱신하면 승인 단계나 버튼 권한에는 이전 값이 남을 수 있어, 한 번의 승인으로 어떤 조회 결과가 달라지는지 함께 추적했습니다.",
    decisions: [
      "일반 승인과 QC 승인의 조회·저장 경로를 분리했습니다. 각 경로에서 받은 권한과 현재 단계를 함께 확인해야 다른 단계의 버튼이 열리지 않습니다.",
      "승인 직후에는 목록·승인 상태·권한을 함께 갱신합니다. 검사 상세 화면(CR0020)은 탭마다 조회 조건이 달라 다른 탭의 결과를 재사용하지 않도록 캐시 키를 나눴습니다.",
      "설비 점검계획(FB0010)은 수정 이력만으로 저장 대상을 고르면 되돌린 값도 남습니다. 저장 시 원본과 필드별로 비교해 실제 변경분만 보냈습니다.",
      "사진을 한 장씩 내려받으며 표를 만들면 다음 사진이 앞선 요청을 기다립니다. Promise.all로 미리 병렬 로드하고 Map에 보관해 같은 이미지를 다시 쓸 수 있게 했습니다.",
    ],
    architecture: {
      title: "검사 종류별 승인과 권한 갱신",
      inputFlowLabel: "승인 대상 선택",
      curationFlowLabel: "단계별 처리 가능 여부 확인",
      outputFlowLabel: "승인 저장 직후",
      inputs: [
        { label: "검사 조건", detail: "작업일·검사명·Work Center·품목·Shift로 목록 조회" },
        { label: "검사 내역", detail: "검사 결과와 OK/NG 판정, LOT SOP·NG 상세 정보 확인" },
      ],
      router: {
        label: "승인 경로 선택",
        detail: "검사 유형에 따라 기존 API와 MSSQL 프로시저를 호출할 경로 구분",
      },
      branches: [
        {
          label: "일반 승인",
          steps: [
            { label: "GA0010·GA0020", detail: "일반 검사 대상과 진행 단계 조회" },
            { label: "사용자 권한 확인", detail: "해당 검사와 담당자에게 허용된 단계 확인" },
          ],
        },
        {
          label: "QC 승인",
          steps: [
            { label: "QC 별도 승인 경로", detail: "GA0030에서 QC 검사 대상과 승인 상태 조회" },
            { label: "QC 권한 확인", detail: "QC 전용 조회 결과로 승인 가능 여부 확인" },
          ],
        },
      ],
      curation: [
        { label: "단계별 권한", detail: "Inspector·Reviewer·Approval 단계별 *_BTN_YN_* 값 확인" },
        { label: "버튼 제어", detail: "현재 단계와 권한이 모두 맞는 CONFIRM 버튼만 활성화하고 해당 경로로 저장" },
      ],
      knowledgeBase: {
        label: "목록·승인 상태·권한 갱신",
        detail: "TanStack Query의 invalidateQueries로 관련 조회 3종의 캐시를 무효화해 화면에 반영",
      },
    },
    verification: [
      "저장소 전체 644개 커밋 중 제가 작성한 커밋은 227개(35.2%)입니다. 제 커밋에서 병합을 제외하면 177개입니다.",
      "DA0010·DA0011에서 DevExtreme의 exportDataGrid와 ExcelJS로 사진을 포함한 Excel 내보내기를 직접 구현했습니다.",
      "브라우저 Canvas에서 이미지를 300px 기준으로 줄이고 JPEG 품질을 0.7로 설정했습니다. /api/proxy-image 응답에는 max-age=86400을 적용했습니다.",
      "실제 운영 시스템의 검사·승인 화면과 공통 UI인 BaseDialog, AlertDialog, VerticalGrid를 개선했습니다.",
    ],
    limits: [
      "기존 API와 MSSQL 저장 프로시저를 연동했습니다. DB 프로시저는 직접 작성하지 않았고 제 .sql 커밋은 0건입니다.",
      "전체 작업에서 AI 코딩 도구를 활용한 비중은 구분하기 어렵습니다. 승인 처리 시간과 이미지 출력 시간의 변화는 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "production-quality-dashboard",
    projectKind: "업무 프로젝트",
    verificationScope: "웹 대시보드 개발 중 · MES 출력 적용",
    title: "생산·품질 대시보드 및 MES 업무 개선",
    period: "2026.02 — 현재",
    role: "현장 화면 요구사항 정리와 데이터 연동 확인 · MES 검사 사진 출력 개선",
    context: "현장 모니터링 웹 대시보드와 생산관리 시스템(MES)",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "TanStack Query",
      "Chart.js",
      "Tailwind CSS",
      "C#",
      ".NET WinForms",
      "DevExpress Spreadsheet",
      "MSSQL 연동",
    ],
    summary:
      "현장 웹 화면에서 어느 작업이 지연됐는지, 어떤 업체에서 어떤 불량이 자주 나오는지 살펴볼 수 있게 했습니다. 검사표를 내보낼 때는 여러 장의 사진이 한 칸에 겹치지 않게 배치했습니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "작업 일정을 훑어봐도 어떤 호기가 늦어지는지 바로 알기 어려웠습니다. 검사 사진이 여러 장이면 출력한 표에서 사진 위치가 어긋나기도 했습니다.",
      role:
        "현장에서 확인할 생산·품질 항목을 정리하고 조회한 값이 화면에 맞게 표시되는지 확인했습니다. 검사표에 사진을 넣는 방식도 개선했습니다.",
      change:
        "주간 계획에서 색으로 지연된 작업을 찾고, 품질 화면에서 업체별 불량을 비교합니다. 검사표 한 칸에 사진이 여러 장이면 크기를 맞춰 나란히 보여 줍니다.",
      scope:
        "현장 모니터링용 생산·품질 웹 화면과 생산관리 프로그램의 Excel 검사표 출력을 개선했습니다.",
    },
    comparison: {
      before: [
        "주간 일정을 확인할 때 호기별로 계획과 진행 상태를 하나씩 대조해야 했습니다.",
        "고해상도 사진을 여러 장 담은 검사표는 출력 도중 메모리가 부족하거나 사진 위치가 어긋났습니다.",
      ],
      after: [
        "작업 상태를 색으로 구분해 지연된 호기를 찾고 자재 준비 상태가 바뀐 곳도 확인합니다.",
        "사진을 출력 크기에 맞게 줄이고 한 셀을 사진 수에 맞춰 나눠 각 사진의 비율을 유지합니다.",
      ],
    },
    discovery:
      "품질 화면에서 불량 건수만 비교하면 특정 업체에 어떤 불량이 몰리는지 찾기 어려웠습니다. 한편 WinForms 검사표에서는 수 MB급 사진을 여러 장 다룰 때의 메모리 부담과 셀·이미지의 좌표 단위 차이로 인한 배치 오류를 각각 해결해야 했습니다.",
    decisions: [
      "업체별 합계는 막대그래프로, 업체와 불량유형의 조합은 색의 농도로 비교하도록 Bar와 HeatMap을 전환할 수 있게 했습니다.",
      "화면 크기가 달라도 여러 호기를 훑어볼 수 있도록 반응형 레이아웃을 적용했습니다. Super Module 주간 계획은 2열에 최대 24호기를 배치하고 경과/지연·진행·완료·중단 상태를 색으로 구분합니다.",
      "Excel에 넣을 사진은 원본 해상도를 유지할 필요가 없어 긴 변을 400px로 줄였습니다. 보간 방식은 HighQualityBicubic을 쓰고 그리드 미리보기에는 150px 썸네일을 사용합니다.",
      "셀 크기와 사진 위치를 같은 기준으로 계산하려고 DocumentUnit.Document로 단위를 통일했습니다. 사진 수에 따라 셀을 최대 4개 슬롯으로 나누고 각 사진의 비율을 유지해 중앙에 배치합니다.",
    ],
    architecture: {
      title: "현장 모니터링 웹과 WinForms 검사표 출력",
      inputFlowLabel: "업무별 데이터 조회",
      curationFlowLabel: "화면과 파일에 맞춘 처리",
      outputFlowLabel: "확인할 결과",
      inputs: [
        { label: "웹 모니터링", detail: "기존 API와 MSSQL을 연동해 생산 실적, 계획, 불량 통계와 준비 상태 조회" },
        { label: "WinForms MES", detail: "JH060_003 검사표에 넣을 행별 데이터와 사진 조회" },
      ],
      router: {
        label: "업무 환경별 처리",
        detail: "웹은 현황을 반복 조회해 표시하고 MES는 선택한 검사 자료로 Excel 파일 생성",
      },
      branches: [
        {
          label: "웹 대시보드",
          steps: [
            { label: "생산과 일정", detail: "생산현황의 공정 맵과 계획 대비 실적, 슈퍼모듈의 주간 계획과 호기별 진행 상태 표시" },
            { label: "품질현황", detail: "월별·호기별·공정별·파트별 Bar·Doughnut 차트와 DPU 추이 등 6종 표시" },
            { label: "업체별 × 불량유형", detail: "chartjs-chart-matrix로 Matrix HeatMap 구성, 막대그래프와 전환" },
          ],
        },
        {
          label: "WinForms 이미지 출력",
          steps: [
            { label: "사진 읽기", detail: "FtpWebResponse의 Stream으로 이미지를 읽고 출력용 크기로 축소" },
            { label: "시트 배치", detail: "DevExpress Spreadsheet에서 PAFC 16컬럼·SOFC 10컬럼의 2개 시트에 사진 배치" },
            { label: "자원 정리", detail: "using으로 사용한 자원을 해제하고 finally에서 임시파일 정리" },
          ],
        },
      ],
      curation: [
        { label: "자재·반제품 준비현황", detail: "직전 조회와 비교해 달라진 항목을 3초 동안 강조" },
        { label: "검사 사진 정렬", detail: "슬롯의 너비와 높이에 맞춰 사진별 크기와 중심 좌표 계산" },
      ],
      knowledgeBase: {
        label: "현장 화면과 Excel 검사표",
        detail: "현장 웹 화면에서 작업 상태와 불량 분포를 확인하고 MES에서 검사 사진을 포함한 파일 출력",
      },
    },
    verification: [
      "웹 모니터링은 생산현황, 품질현황, 슈퍼모듈, 자재·반제품 준비현황, 반제품 전체 공정 안돈, 설비 2호기의 6개 화면입니다.",
      "자재·반제품 준비현황은 10초마다, 나머지 5개 화면은 5초마다 데이터를 다시 조회합니다.",
      "2026년 3~12월 웹 저장소에서 제가 작성한 커밋은 46개입니다. 2026년 2~12월 WinForms MES 저장소 전체에서 작성한 커밋은 257개입니다.",
      "JH060_003의 사진 포함 Excel 출력은 2026년 3~7월에 개선했습니다. 출력 파일에서 사진 위치와 비율, 여백을 확인했습니다.",
    ],
    limits: [
      "웹 화면은 주기적 DB Polling으로 갱신합니다. 설비 2호기 화면의 일부 상태등은 고정값입니다.",
      "웹 화면 구현에 AI 코딩 도구를 활용했고, 저는 현장 요구사항과 조회 결과를 확인했습니다. 기존 DB 프로시저를 연동했으며 직접 작성하지 않았습니다. 제 .sql 커밋은 0건입니다.",
      "사진 출력 전후의 처리 시간과 메모리 사용량 변화는 측정하지 않았습니다.",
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
