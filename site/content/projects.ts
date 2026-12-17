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
  implementationMode?: string;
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
    implementationMode: "직접 구현 · 운영 유지보수",
    title: "대학 학사·입학 업무 시스템",
    period: "2024.07 — 2026.01",
    role: "학적 조회·전과 처리 화면 개발 및 유지보수 · 입학전형 확정 절차 적용",
    context: "대학 학사·입학 담당자가 사용하는 업무 화면",
    stack: ["C#", "ASP.NET WebForms", "DevExpress", "MSSQL 연동"],
    summary:
      "전과 신청을 접수한 뒤에도 담당자는 심사 결과를 입력해야 했습니다. 신청 내용을 고칠 수 있는 시점과 결과를 등록할 수 있는 시점을 나눠 화면에 반영했습니다.",
    tier: "featured",
    snapshot: {
      problem:
        "전과는 신청 상태에 따라, 입학전형은 결과 확정 여부에 따라 수정할 수 있는 항목이 달랐습니다.",
      role:
        "통합학적조회와 전과 처리 화면을 개발하고 입학전형 화면에 공통 확정 규칙을 적용했습니다.",
      change:
        "전과 최종 승인 시 학적 반영 서비스를 호출하고, 입학전형 결과가 확정되면 화면에서 수정을 제한합니다.",
      scope:
        "대학 학사 담당자의 학생 기록 조회와 전과 처리, 입학 담당자의 실기고사 배점 등록과 전형 결과 확정에 적용했습니다.",
    },
    comparison: {
      before: [
        "한 학생의 성적과 등록 내역을 비교하려면 조회 화면을 오가야 했습니다.",
        "실기고사 배점표를 받은 뒤 화면에 점수를 다시 입력했습니다.",
      ],
      after: [
        "통합학적조회에서 학생을 한 번 선택하고 항목을 바꿔 가며 기록을 대조합니다.",
        "입학 담당자가 배점표를 Excel 파일로 올려 한꺼번에 등록합니다.",
      ],
    },
    discovery:
      "전과 화면에서 신청 상태별로 수정·삭제와 결과 등록 조건을 대조했습니다. 접수를 마친 신청도 심사 결과를 기다리는 동안에는 입력할 항목이 남아 있어, 접수 여부 하나로 화면 전체를 잠글 수 없었습니다.",
    decisions: [
      "신청 상태와 확정 여부를 함께 확인해 동작별로 버튼을 제어했습니다. 결과 등록과 학적 변경은 시점이 달라 학적 반영 서비스는 최종 승인 시 호출하도록 연결했습니다.",
      "학생을 선택할 때 모든 내역을 불러오는 대신 선택한 탭의 UserControl에서 필요한 자료만 조회하도록 했습니다. 탭을 바꾸면 어떤 조회가 실행되는지 Visible 조건을 따라 확인했습니다.",
      "전형마다 확정 후 수정 조건을 따로 두면 같은 규칙을 여러 곳에서 관리해야 합니다. 신입학과 편입학에 공통 처리를 적용하고 전형별 화면에서 확정 상태를 확인하도록 했습니다.",
    ],
    system: [
      { label: "통합학적조회", detail: "SCC001의 20개 탭 중 Visible이 true인 탭의 UserControl에서 학생별 자료 조회" },
      { label: "전과 처리", detail: "SCF001의 7개 탭에서 상태별로 동작 제어, 최종 승인 경로인 Etc1Cmd07에서 학적 반영 서비스 호출" },
      { label: "실기고사 배점", detail: "Excel 배점을 WebMethod인 SpSetDataDBTxn에서 ProxyMsSql을 거쳐 기존 MSSQL 프로시저로 전달" },
      { label: "입학전형 확정", detail: "ENTNCommon.cs의 공통 처리와 각 전형 화면의 확정 후 수정 제한" },
    ],
    verification: [
      "2024-07-16부터 2026-01-08까지 학사·입학 두 저장소에서 제가 작성한 커밋은 합산 982개이며, 병합을 제외하면 642개입니다.",
      "신입학 16개와 편입학 7개를 합한 23개 전형 화면에서 공통 확정 처리와 수정 제한을 확인했습니다.",
      "SCF001.aspx.cs에서 최종 승인 시 호출하는 서비스를, BAA022.aspx.cs에서 배점 일괄 등록에 쓰는 WebMethod를 확인했습니다.",
    ],
    limits: [
      "기존 업무 서비스와 DB 프로시저를 연동했습니다. 프로시저는 직접 작성하지 않았고 제 .sql 커밋은 0건입니다.",
      "당시 AI 도구의 작업 비중은 구분하기 어렵습니다. 처리 시간과 입력 오류율의 변화는 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "qms-approval-system",
    projectKind: "업무 프로젝트",
    verificationScope: "실제 운영 시스템",
    implementationMode: "직접 구현 · 운영 유지보수",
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
      "같은 검사표를 열어도 검토가 어디까지 끝났는지에 따라 다음 승인자가 달랐습니다. 현재 단계에서 담당자에게 허용된 승인 버튼만 활성화하도록 만들었습니다.",
    tier: "featured",
    snapshot: {
      problem:
        "검사 목록만 봐서는 저장 후에도 같은 사람이 승인할 수 있는지 판단하기 어려웠습니다.",
      role:
        "검사·승인 화면을 개발하고 설비 점검계획의 저장 조건과 검사 사진을 포함한 Excel 출력을 구현했습니다.",
      change:
        "검사 상세 저장에 성공하면 목록과 함께 승인 상태와 사용자 권한을 다시 조회합니다.",
      scope:
        "운영 중인 QMS의 검사 결과 입력, 일반·QC 승인, 설비 점검계획 편집과 결과표 출력에 적용했습니다.",
    },
    comparison: {
      before: [
        "승인할 항목을 찾으려면 검사별 진행 단계와 본인 권한을 대조해야 했습니다.",
        "점검계획의 여러 칸을 고친 뒤에는 어떤 값을 원래대로 돌렸는지 다시 살펴야 했습니다.",
      ],
      after: [
        "검사 상세에서 활성화된 버튼으로 자신이 맡은 단계를 처리합니다.",
        "같은 행에서 두 칸을 고치고 한 칸을 되돌리면 나머지 한 칸만 저장합니다.",
      ],
    },
    discovery:
      "검사 상세 화면에서 CONFIRM 버튼의 조건을 따라가 보니 목록, 승인 상태, 사용자 권한을 각각 다른 키로 조회했습니다. 저장 후 목록만 다시 읽으면 버튼이 참조하는 권한 값은 이전 조회 결과로 남을 수 있었습니다.",
    decisions: [
      "일반 승인과 QC 승인은 호출할 프로시저가 달라 API 경로를 나눴습니다. 버튼을 표시할 때는 검사 유형만으로 결정할 수 없어 현재 단계와 사용자별 권한 값을 함께 확인했습니다.",
      "검사 상세(CR0020)는 날짜와 선택한 탭을 캐시 키에 넣어 다른 조건의 결과를 구분했습니다. 저장 성공 시에는 목록·승인·권한 키를 모두 무효화하고, 승인 목록 그리드에서는 목록 키만 무효화합니다.",
      "점검계획(FB0010)은 편집 이력만으로 되돌린 값을 가려낼 수 없어 원본과 필드별로 비교했습니다. 원래 값과 같은 필드를 빼고 변경분이 없는 행은 저장 대상에서 제외했습니다.",
      "사진을 순서대로 받으면 다음 사진이 앞선 요청을 기다립니다. Promise.all로 사진을 미리 병렬로 불러오고 같은 사진은 Map에 담아 재사용했습니다.",
    ],
    architecture: {
      title: "일반·QC 승인 경로와 검사 상세의 권한 확인",
      inputFlowLabel: "승인 대상 선택",
      curationFlowLabel: "단계별 처리 가능 여부 확인",
      outputFlowLabel: "화면별 저장 성공 처리",
      inputs: [
        { label: "검사 조건", detail: "작업일·검사명·Work Center·품목·Shift로 목록 조회" },
        { label: "검사 내역", detail: "검사 결과와 OK/NG 판정, LOT SOP·NG 상세 정보 확인" },
      ],
      router: {
        label: "승인 경로 선택",
        detail: "API 라우트에서 일반·QC 승인 요청을 각각 기존 MSSQL 프로시저에 연결",
      },
      branches: [
        {
          label: "일반 승인",
          steps: [
            { label: "GA0010·GA0020", detail: "승인 목록에서 APPROVAL_BTN_YN과 FINAL_APPROVAL_BTN_YN으로 버튼 제어" },
            { label: "일반 승인 API", detail: "SP_QMS_GA0010_APPROVE 호출" },
          ],
        },
        {
          label: "QC 승인",
          steps: [
            { label: "QC 별도 승인 경로", detail: "GA0030에서 QC 검사 대상과 승인 상태 조회" },
            { label: "QC 승인 API", detail: "SP_QMS_GA0010_APPROVE_QC 호출" },
          ],
        },
      ],
      curation: [
        { label: "단계별 권한", detail: "CR0020·CR0022에서 Inspector·Reviewer·Approval 단계별 *_BTN_YN_* 값 확인" },
        { label: "버튼 제어", detail: "ApproveAuthData에서 해당 단계의 권한 값이 Y인 경우 CONFIRM 활성화" },
      ],
      knowledgeBase: {
        label: "목록·승인 상태·권한 갱신",
        detail: "invalidateQueries로 CR0020은 목록·승인 상태·권한 3종, GA0010·GA0020·GA0030 그리드는 목록 캐시만 무효화",
      },
    },
    verification: [
      "저장소 전체 644개 커밋 중 제가 작성한 커밋은 227개(35.2%)입니다. 병합을 제외하면 177개입니다.",
      "CR0020의 saveMutation.onSuccess에서 search, approval, inspect_approve_auth_check 키를 확인했습니다. FB0010Grid는 originalDataRef를 기준으로 editing.changes를 정리합니다.",
      "DA0010·DA0011에서 DevExtreme의 exportDataGrid와 ExcelJS로 사진을 포함한 Excel 내보내기를 직접 구현했습니다.",
      "브라우저 Canvas에서 이미지를 300px 기준으로 줄이고 JPEG 품질을 0.7로 설정했습니다. /api/proxy-image 응답에는 max-age=86400을 적용했습니다.",
      "공통 UI인 BaseDialog, AlertDialog, VerticalGrid의 개선 내역이 제 커밋에 남아 있습니다.",
    ],
    limits: [
      "기존 API와 MSSQL 저장 프로시저를 연동했습니다. DB 프로시저는 직접 작성하지 않았고 제 .sql 커밋은 0건입니다.",
      "당시 AI 도구의 작업 비중은 구분하기 어렵습니다. 승인 처리 시간과 이미지 출력 시간의 변화는 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "production-quality-dashboard",
    projectKind: "업무 프로젝트",
    verificationScope: "웹 대시보드 개발 중 · MES 출력 적용",
    implementationMode: "웹 AI 협업 · MES 직접 구현",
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
      "업체별 불량 합계만으로는 어떤 유형이 많은지 알기 어려웠습니다. 웹에서 업체와 불량 유형을 교차해 볼 수 있도록 비교 기준을 정하고 조회값과 화면을 대조했습니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "현장에서는 호기별 일정과 불량 분포를 비교해야 했고, MES 검사표에는 한 칸에 크기가 다른 사진을 여러 장 담아야 했습니다.",
      role:
        "웹은 현장 요구사항을 정리하고 표시값을 확인했으며, MES에서는 검사 사진을 Excel 셀에 배치하는 코드를 직접 작성했습니다.",
      change:
        "웹은 계획과 진행 상태를 색으로 구분하고, MES는 사진 수에 맞춰 각 사진이 차지할 너비를 계산합니다.",
      scope:
        "2026년 2월에 참여한 WinForms MES의 검사표 출력과 3월부터 개발 중인 현장 모니터링 웹이 대상입니다.",
    },
    comparison: {
      before: [
        "주간 계획표에서 늦어진 작업을 찾으려면 호기별 일정을 하나씩 대조해야 했습니다.",
        "검사 사진이 여러 장이면 출력한 파일에서 사진 위치가 어긋나기도 했습니다.",
      ],
      after: [
        "주간 계획에서 날짜가 지난 항목을 찾고 호기별 진행표에서 지연과 중단을 구별합니다.",
        "검사표 한 칸에서 최대 네 장의 사진을 원래 비율대로 나란히 봅니다.",
      ],
    },
    discovery:
      "MES에서 출력 파일의 사진 위치와 여백을 살펴보니 셀 크기와 이미지 좌표의 단위가 달랐습니다. 사진 해상도를 낮춰도 배치 문제는 남기 때문에 셀과 사진에 같은 단위를 쓰고 실제 사진 수에 맞춰 위치를 계산해야 했습니다.",
    decisions: [
      "웹 화면은 AI와 함께 구현했습니다. 업체별 합계는 막대그래프로, 같은 업체 안의 불량 유형 분포는 HeatMap으로 비교하도록 정하고 조회 결과와 화면 표시를 대조했습니다.",
      "슈퍼모듈은 2열에 최대 24호기를 배치합니다. 날짜가 지난 것과 작업이 늦어진 것을 구별하도록 주간 계획은 경과·완료·진행을, 호기별 표는 중단·완료·지연·정상을 색으로 표시합니다.",
      "검사표에 원본 크기의 사진을 넣을 필요가 없어 긴 변을 400px로 줄였습니다. 축소에는 HighQualityBicubic을 쓰고 그리드에는 150px 미리보기를 사용했습니다.",
      "DocumentUnit.Document로 좌표 단위를 맞추고 셀을 실제 사진 수에 따라 최대 4개 슬롯으로 나눴습니다. 각 사진의 비율을 유지해 중앙에 놓고 출력 파일에서 위치와 여백을 확인했습니다.",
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
            { label: "업체별 × 불량유형", detail: "SupplierDefectChart에서 chartjs-chart-matrix로 Matrix HeatMap 구성, 막대그래프와 전환" },
          ],
        },
        {
          label: "WinForms 이미지 출력",
          steps: [
            { label: "사진 읽기", detail: "FtpWebResponse.GetResponseStream()으로 이미지를 읽고 출력용 크기로 축소" },
            { label: "시트 배치", detail: "DevExpress Spreadsheet에서 PAFC 16컬럼·SOFC 10컬럼의 2개 시트에 사진 배치" },
            { label: "자원 정리", detail: "using으로 사용한 자원을 해제하고 finally에서 임시파일 정리" },
          ],
        },
      ],
      curation: [
        { label: "자재·반제품 준비현황", detail: "직전 조회와 비교해 달라진 항목을 3초 동안 강조" },
        { label: "검사 사진 정렬", detail: "셀 너비를 실제 사진 수로 나누고 각 영역의 중심에 맞춰 배치(Placement.MoveAndSize)" },
      ],
      knowledgeBase: {
        label: "현장 화면과 Excel 검사표",
        detail: "현장 웹 화면에서 작업 상태와 불량 분포를 확인하고 MES에서 검사 사진을 포함한 파일 출력",
      },
    },
    verification: [
      "웹 모니터링은 생산현황, 품질현황, 슈퍼모듈, 자재·반제품 준비현황, 반제품 전체 공정 안돈, 설비 2호기의 6개 화면입니다.",
      "TanStack Query의 refetchInterval은 자재·반제품 준비현황에서 10초, 나머지 5개 화면에서 5초입니다.",
      "2026년 3~12월 주 웹 저장소에서 제가 작성한 커밋은 46개입니다. 2~12월 WinForms MES 저장소 전체에서 제 커밋은 257개입니다.",
      "검사 사진을 출력하는 JH060_003.cs의 변경 이력은 2026년 3~7월에 남아 있습니다.",
    ],
    limits: [
      "웹은 주기적으로 DB를 다시 조회합니다. 설비 2호기 화면의 밸브·스위치 상태등 10개는 고정값입니다.",
      "AI는 웹 화면 구현을 도왔습니다. 웹에서 기존 DB 프로시저를 연동했고 직접 작성하지 않았습니다. 웹 저장소에서 제 .sql 커밋은 0건입니다.",
      "MES 사진 출력 전후의 처리 시간과 메모리 사용량은 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "consumer-review-dashboard",
    projectKind: "산학 프로젝트",
    verificationScope: "산학 협력 · 리뷰 분류와 시각화",
    implementationMode: "직접 구현 · 산학 팀 프로젝트 참여",
    title: "소비자 리뷰 분석 대시보드",
    period: "2023.03 — 2024.03",
    role: "리뷰 분류 · 차트 구현 및 탭 전환 오류 수정 참여",
    context: "대학 재학 중 참여한 산학 협력 과제",
    stack: ["Django", "JavaScript", "D3.js", "Chart.js", "SQL"],
    summary:
      "리뷰 분석 탭을 다시 열면 이전 워드클라우드가 새 그림과 겹쳤습니다. 산학 팀에서 원인을 찾아 기존 그림을 지우고 다시 그리도록 수정하는 데 참여했습니다.",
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
        "같은 단어가 칭찬과 불만에 모두 쓰여 등장 횟수만으로는 소비자 반응을 구분하기 어려웠습니다.",
      role:
        "리뷰를 직접 읽고 분류했으며 긍정·부정 비교 차트 구현과 탭 전환 오류 수정에 참여했습니다.",
      change:
        "리뷰에 붙인 분류에 따라 주요 표현을 두 트리맵에 나눠 표시합니다.",
      scope:
        "산학 협력 과제에서 팀이 분류한 소비자 리뷰와 그 결과를 비교하는 분석 화면이 대상입니다.",
    },
    comparison: {
      before: [
        "자주 쓰인 표현이 칭찬인지 불만인지 보려면 관련 리뷰를 다시 읽었습니다.",
        "탭을 오가면 같은 자리에 단어가 겹쳐 어느 결과에 속한 표현인지 구별하기 어려웠습니다.",
      ],
      after: [
        "긍정과 부정에서 각각 어떤 표현이 두드러지는지 영역 크기로 비교합니다.",
        "같은 탭을 다시 열어도 현재 선택한 결과의 워드클라우드만 보입니다.",
      ],
    },
    discovery:
      "탭을 다시 열 때 데이터를 불러오는 동작과 차트 영역을 함께 살폈습니다. 새 데이터를 받아도 이전 SVG가 같은 영역에 남아 그 위에 워드클라우드를 하나 더 그리고 있었습니다.",
    decisions: [
      "빈도만 보여 주면 표현이 쓰인 맥락을 놓칠 수 있어 긍정·부정 트리맵을 분리했습니다. 같은 단어가 양쪽에서 차지하는 크기를 비교할 수 있습니다.",
      "항목별 비중은 도넛 차트로, 실제 건수는 바 차트로 표시했습니다. 전체에서 차지하는 비율과 리뷰 수를 따로 읽을 수 있도록 했습니다.",
      "데이터를 다시 요청해도 이미 그린 그림은 남습니다. clearWordCloud에서 기존 SVG를 지운 뒤 다시 그리도록 수정하는 데 참여하고, 코드에서 두 동작의 순서를 확인했습니다.",
    ],
    system: [
      { label: "리뷰 분류", detail: "소비자 리뷰를 읽고 기준에 맞춰 라벨 부여" },
      { label: "분포 비교", detail: "도넛·바 차트로 항목별 비중과 건수 표시" },
      { label: "표현 비교", detail: "워드클라우드와 긍정·부정 트리맵으로 주요 단어 표시" },
      { label: "탭 전환", detail: "clearWordCloud에서 svg.remove()로 기존 그림을 지운 뒤 다시 그리기" },
    ],
    verification: [
      "2023.03~2024.03 사이 프로젝트 저장소에서 제 계정에 귀속된 커밋은 106개입니다.",
      "시각화 코드에서 긍정·부정 트리맵과 워드클라우드를 확인했습니다. clearWordCloud는 svg.remove()로 기존 SVG를 지웁니다.",
    ],
    limits: [
      "리뷰 약 3~4만 건은 팀 라벨링 작업에 참여하며 추산한 규모입니다. 사내 서버 이관과 담당자 시연도 저장소 밖에서 참여한 일입니다.",
      "분류자 간 일치율과 이관 후 사용 빈도는 따로 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "wiki-knowledge-system",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 실사용",
    implementationMode: "AI 협업 · 구조 설계 및 검증",
    title: "LLM WIKI — 대화로 찾고 남기는 업무 기록",
    period: "2026.07 — 현재",
    role: "검색·기록 기준 설정 · 저장 위치 지정 · 답변과 저장 결과 확인",
    context: "개인 업무 기록 검색과 할 일 정리",
    stack: ["Telegram", "Slack", "Hermes Agent", "Python", "Git", "YAML", "Obsidian", "Markdown"],
    summary:
      "지난 결정의 이유를 찾을 때마다 어느 폴더에 기록했는지부터 떠올려야 했습니다. 메신저에서 질문하면 답과 함께 근거 문서를 제시하도록 기준을 정했습니다.",
    tier: "featured",
    snapshot: {
      problem:
        "대화에서 나온 메모를 남길 때마다 새 기록인지 기존 문서에 보탤 내용인지 구분해야 했습니다.",
      role:
        "검색과 저장 규칙을 정하고 답변을 원문과 대조한 뒤 요청한 메모가 한 번만 저장되는지 확인했습니다.",
      change:
        "대표 에이전트가 앞선 대화를 참고해 조회와 기록을 구분하고, 기존 문서를 바꿀 때는 대상 경로와 파일 수를 검사합니다.",
      scope:
        "Telegram과 Slack에서 쓰는 개인 업무 기록과 할 일 목록에 적용했습니다.",
    },
    comparison: {
      before: [
        "기억나는 단어로 검색한 뒤 후보 문서를 하나씩 열어 결정의 배경을 찾았습니다.",
        "짧은 메모도 저장할 폴더를 고르고 문서를 열어 적었습니다.",
      ],
      after: [
        "답에 표시된 출처에서 앞뒤 맥락을 확인하고 같은 대화에서 이어서 질문합니다.",
        "대화 중에 일반 메모를 남겨 달라고 하면 지정한 Inbox에 기록됩니다.",
      ],
    },
    discovery:
      "‘그 내용을 기록해 줘’라는 요청에서 키워드만 읽으면 무엇을 남겨야 하는지 알 수 없습니다. 검색한 문서가 오래된 경우도 있어, 앞선 대화를 어디까지 참고할지와 답의 근거를 어떻게 보여 줄지 먼저 정했습니다.",
    decisions: [
      "앞선 대화를 놓치지 않도록 대표 에이전트가 대화를 이어 가고 조회·계획·기록 역할에는 각자 필요한 도구를 나눠 줬습니다. Hermes 연동 코드와 테스트 작성은 AI에 맡겼습니다.",
      "근거가 필요한 답에는 출처와 동기화 시각을 붙이고 기본 추천은 짧게 제시하도록 했습니다. 지난 결정에 대한 답은 인용한 문서를 열어 원문과 대조했습니다.",
      "새 메모를 쓸 때마다 승인을 반복하지 않도록 명시적인 저장 요청을 기준으로 삼았습니다. 실제 대화 뒤 Inbox를 열어 요청한 내용이 한 번만 들어갔는지 확인했습니다.",
      "기존 문서에는 다른 기록도 있어 변경 범위를 좁혔습니다. 변경 코드에서 허용 경로와 파일 수를 검사하는 부분, Git push가 실패하면 수정 내용을 되돌리는 절차를 확인했습니다.",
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
            { label: "최신 여부 확인", detail: "동기화에 실패했거나 기록이 오래되면 현재 상황에 대한 답변 제한" },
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
      "Hermes 설정에서 대표 에이전트 1개와 조회·계획·기록을 담당하는 전문 역할 3개를 확인했습니다.",
      "apply_wiki_change는 wiki/ 아래 파일을 최대 3개까지 허용합니다. 코드에 YAML 검사와 Git push 실패 시 복구 절차가 있습니다.",
    ],
    limits: [
      "AI가 Hermes 연동 코드와 테스트를 작성했습니다. 직접 확인한 범위는 개인 문서에 관한 답변과 메모 저장 결과입니다.",
      "복구 절차는 코드로 확인했습니다. 검색 정확도와 작업 시간 변화는 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "toki-status-tray",
    projectKind: "개인 프로젝트",
    verificationScope: "Windows 설치 확인 · v0.1.3",
    implementationMode: "AI 협업 · 표시 기준 정의 및 설치 확인",
    title: "Toki — AI 코딩 도구의 작업 상태와 남은 사용량",
    period: "2026.11",
    role: "작업 상태와 한도 표시 기준 정의 · Windows 설치본 확인",
    context: "macOS 메뉴 막대와 Windows 시스템 트레이에서 쓰는 앱",
    stack: ["Tauri v2", "Rust", "React", "TypeScript", "SQLite"],
    summary:
      "여러 AI 도구가 동시에 일하면 어느 창에서 제 답을 기다리는지 찾기 어려웠습니다. 실행 중인 작업보다 입력 요청을 아이콘에 먼저 표시하도록 우선순위를 정했습니다.",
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
        "한 모델의 한도만 부족해도 도구 전체를 더 쓸 수 없는 것처럼 보였습니다.",
      role:
        "작업 상태와 한도 표시 규칙을 정하고 Windows 설치본에서 도구별 상태와 잔여량을 확인했습니다.",
      change:
        "개별 한도 알림과 도구 전체의 소진 판정을 분리했습니다.",
      scope:
        "Codex, Antigravity, Claude Code의 세션과 사용 한도를 macOS 메뉴 막대와 Windows 트레이에 표시합니다.",
    },
    comparison: {
      before: [
        "다른 작업을 하다가 승인 요청이 있는지 보려면 도구 창을 하나씩 열었습니다.",
        "한도 경고가 뜨면 같은 도구에서 다른 모델을 쓸 수 있는지 따로 확인해야 했습니다.",
      ],
      after: [
        "아이콘에 입력 요청이 뜨면 상세 패널에서 답을 기다리는 작업을 찾습니다.",
        "Gemini와 3P의 잔여량을 나란히 보고 계속 쓸 수 있는 그룹을 고릅니다.",
      ],
    },
    discovery:
      "Antigravity의 SQLite 기록과 훅은 같은 대화도 서로 다른 시점에 갱신합니다. 마지막에 도착한 값만 쓰면 이미 종료한 작업이 실행 중으로 보일 수 있어 대화 식별자와 관측 시각, 종료 표시를 함께 보도록 기준을 세웠습니다.",
    decisions: [
      "수집기와 화면, 테스트 구현은 AI에 맡겼습니다. 저는 아이콘에는 가장 먼저 대응할 상태 하나를, 상세 패널에는 도구별 세션과 남은 한도를 보여 주도록 정했습니다.",
      "대화 ID가 같은 기록끼리 관측 시각을 비교하되 종료한 대화는 먼저 제외하도록 했습니다. 늦게 들어온 훅이 대화를 되살리지 않는지 코드와 테스트 정의를 살폈습니다.",
      "모델 그룹 이름을 고정하면 새 그룹을 놓칩니다. quota·rate_limits·quotas의 항목을 그룹별로 묶고 일부 그룹만 부족할 때 전체 소진으로 판정하지 않는지 검토했습니다.",
      "Windows에 v0.1.3을 설치해 작업 상태와 잔여량이 함께 보이는지 확인했습니다. v0.1.4에서는 한도 풀마다 어떤 조건에서 소진으로 판정하는지 코드를 확인했습니다.",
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
      "Windows에서 v0.1.3 설치 후 도구별 상태와 잔여량 표시를 확인했습니다.",
      "v0.1.4에서 이름이 있는 풀만 쓰는 경우 모든 풀에 잔여량 5% 이하인 항목이 하나 이상 있어야 해당 도구를 소진 상태로 판정합니다.",
      "앱 시작 시 기존에 설정한 Toki 훅 스크립트를 복원하고 Windows 구형 명령의 따옴표 오류를 교정하는 코드가 있습니다.",
      "v0.1.4에 정의된 Rust 테스트 34개에는 종료된 대화와 일부 풀만 소진된 경우가 포함됩니다.",
      "릴리즈 빌드 설정에는 macOS Apple Silicon·Intel, Windows, Ubuntu의 4개 환경이 있습니다.",
    ],
    limits: [
      "수집기와 화면, 테스트는 AI가 작성했습니다. 직접 설치해 확인한 범위는 Windows v0.1.3 설치본입니다.",
      "v0.1.4의 근거는 코드와 테스트 정의입니다. 다른 운영체제의 설치 결과는 확인하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "porta-mobile-remote",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 사용 · Mac과 iPhone",
    implementationMode: "AI 협업 · 절차 설계 및 실기기 확인",
    title: "Porta — 휴대폰에서 이어가는 AI 개발 작업",
    period: "2026.11 — 2026.12",
    role: "모바일 작업 범위와 연결 방식 결정 · 원격 조회와 승인 확인",
    context: "개인 네트워크에서 Mac의 작업을 이어가는 모바일 웹앱",
    stack: ["Python", "aiohttp", "xterm.js", "Herdr", "Tailscale", "macOS LaunchAgent"],
    summary:
      "밖에 있을 때 Mac의 AI 작업이 승인을 기다리면 자리로 돌아가야 했습니다. 휴대폰에서 변경 내용을 읽고 해당 작업에 답하는 절차를 설계했습니다.",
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
        "대화와 최근 출력만 살펴보려고 터미널에 연결해도 기존 연결이나 화면 크기에 영향을 줄 수 있었습니다.",
      role:
        "모바일에서 조회와 제어를 구분하고 iPhone에서 보낸 응답이 선택한 Mac 작업에 전달되는지 확인했습니다.",
      change:
        "대화는 읽기 전용으로 열고 터미널 연결과 기존 연결 인수는 각각 사용자가 선택하도록 했습니다.",
      scope:
        "개인 Tailscale 네트워크에서 Mac의 Herdr로 실행한 AI 작업과 셸 세션을 다룹니다.",
    },
    comparison: {
      before: [
        "승인 요청이 오면 Mac의 작업 창을 찾아 무엇이 바뀌었는지 살펴봤습니다.",
        "실행 중인 작업에서 최근 출력을 읽지 못하면 어디까지 진행했는지 알기 어려웠습니다.",
      ],
      after: [
        "휴대폰 알림에서 작업을 열고 Git 변경 내역을 검토한 뒤 승인 키를 보냅니다.",
        "최근 기록을 가져올 수 없을 때도 지금 터미널에 보이는 내용으로 진행 상황을 확인합니다.",
      ],
    },
    discovery:
      "대화가 보이지 않을 때 무조건 로그를 다시 읽는 방식으로는 부족했습니다. 대화 로그를 지원하지 않는 작업도 있었고, 실행 중인 작업에서는 Herdr가 최근 출력 요청에 agent_not_idle을 반환했습니다. 두 경우에 각각 무엇을 대신 보여 줄지 정해야 했습니다.",
    decisions: [
      "AI에 서버와 화면, 테스트 구현을 맡기고 저는 조회와 입력 경로를 나눴습니다. 대화는 Mac의 로컬 로그에서 읽고 승인 키와 추가 요청만 선택한 Herdr 작업에 보냅니다.",
      "대화 로그를 지원하지 않으면 출력 화면을 엽니다. 최근 출력 요청에서 작업이 실행 중이라는 응답을 받으면 같은 요청을 반복하는 대신 visible로 현재 화면을 다시 요청하도록 했습니다.",
      "다른 기기의 연결을 유지할 수 있도록 터미널 연결과 인수를 별도 동작으로 나눴습니다. 통신이 끊기면 인수 옵션 없이 최대 45초 동안 재연결을 시도합니다.",
      "Mac에서 LaunchAgent로 서버를 띄우고 Tailscale HTTPS로 접속하도록 정했습니다. iPhone에서 작업을 열어 승인 응답을 보낸 뒤 선택한 작업에 전달됐는지 확인했습니다.",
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
      "Mac과 iPhone에서 작업 조회와 승인 응답 전달을 확인했습니다. 2026년 12월 v3에는 셸 작업을 포함한 패널 목록과 패널 이름 변경 및 닫기 기능이 있습니다.",
      "새 프로필을 워크스페이스·탭·분할 화면에서 실행할 수 있습니다. 격리된 Herdr 환경을 쓰는 테스트에 세 가지 실행 위치가 포함됩니다.",
      "12월 10일 커밋에는 Python 테스트 90개와 JavaScript 테스트 10개가 정의돼 있습니다. Python 테스트 중 4개는 격리 Herdr E2E 테스트입니다.",
    ],
    limits: [
      "서버와 화면, 테스트는 AI가 작성했습니다. 실기기 확인은 개인망에 연결한 Mac과 iPhone에서 진행했습니다.",
      "외부 알림은 별도 연동이 필요합니다. 서버의 상시 가동률은 측정하지 않았습니다.",
    ],
    metrics: [],
  },
  {
    slug: "market-research-agent",
    projectKind: "개인 프로젝트",
    verificationScope: "개인 실험 · 초기 Telegram 수신 확인",
    implementationMode: "AI 협업 · 조회 기준 정의 및 수신 확인",
    title: "시장 리서치 — 조회 시각과 함께 보는 주가와 거래량",
    period: "2026.09 — 현재",
    role: "시세 기준 시각과 응답 방식 정의 · 초기 메시지 수신 확인",
    context: "메신저에서 국내 주식의 현재가와 거래량을 조회하는 개인 도구",
    stack: ["Python", "Hermes Agent", "Toss REST API", "Shell", "Telegram", "Slack"],
    summary:
      "지난 보고서의 종가와 방금 조회한 가격을 구분하기 어려웠습니다. 현재가 옆에 조회 시각과 출처를 표시하고 조회가 끝나면 한 번만 답하도록 기준을 정했습니다.",
    tier: "supporting",
    snapshot: {
      problem:
        "시세 요청을 보낸 시점과 실제 응답을 받은 시점이 다르고, 진행 중인 1분봉은 거래량이 계속 바뀝니다.",
      role:
        "가격의 기준 시각과 거래량 비교 조건을 정하고 초기 Telegram 연동에서 메시지 수신을 확인했습니다.",
      change:
        "시세 응답을 받은 시각을 기록하고 거래량 배율은 집계가 끝난 구간만 사용해 계산합니다.",
      scope:
        "국내 주식 1~5개 종목을 한 번에 요청하는 개인 메신저 조회에 적용했습니다.",
    },
    comparison: {
      before: [
        "대화에 남은 가격이 언제 조회한 값인지 확인하려고 보고서와 시세 화면을 다시 열었습니다.",
        "진행 안내가 도착하면 최종 결과가 올 때까지 대화창을 다시 확인해야 했습니다.",
      ],
      after: [
        "가격에 붙은 시각과 출처를 보고 이전 보고서의 종가와 구분합니다.",
        "요청한 종목의 현재가와 최근 거래량 배율을 한 메시지에서 비교합니다.",
      ],
    },
    discovery:
      "초기 Telegram 연동에서 조회를 비동기로 맡겼더니 진행 안내와 최종 답이 따로 도착했습니다. 요청 시각만으로는 응답이 늦어진 경우를 구분할 수 없어, 언제 답을 보내고 어떤 시각을 표시할지 정했습니다.",
    decisions: [
      "AI에 프로필과 조회 코드, 테스트 작성을 맡겼습니다. 저는 여러 종목을 묶어 동기 호출하고 결과를 기다렸다가 한 번만 답하도록 바꾼 뒤 초기 Telegram 수신을 확인했습니다.",
      "응답 시각과 제공처 시각을 구분하고 시간 초과나 빈 응답은 실패로 처리하도록 했습니다. 조회에 실패했을 때 지난 종가가 현재가 자리에 들어가지 않도록 정한 기준입니다.",
      "거래가 일시적으로 몰린 구간의 영향을 줄이려고 평균 대신 직전 20개 완성 1분봉의 거래량 중앙값을 골랐습니다. 최근 완성 봉을 이 값과 비교하고 미완성 봉을 제외하는 조건을 테스트 정의에서 확인했습니다.",
      "시세 조회에 필요한 권한만 쓰도록 stock-live-market 프로필을 분리했습니다. 이 프로필에서는 주문과 계좌·보유 내역 접근을 금지했습니다.",
    ],
    system: [
      { label: "종목 검사", detail: "stock-cio가 받은 1~5개 종목을 6자리 영문 대문자·숫자 코드로 검증" },
      { label: "동기 브리지", detail: "stock-live-market 호출에 전체 제한 65초, 실행 예산 55초, 최대 6턴 적용" },
      { label: "시세 조회", detail: "Toss API에서 현재가와 기본 1분봉 30개를 조회하고 응답 완료 시각 기록" },
      { label: "결과 반환", detail: "완성 봉으로 계산한 거래량 배율, 현재가, 관측 시각, 신선도와 출처를 최종 답변에 반영" },
    ],
    verification: [
      "완성 1분봉이 최소 21개이고 직전 20개 거래량의 중앙값이 0보다 클 때 배율을 계산합니다. 최근 거래량이 직전 20개 중앙값의 3배 이상이면 경고합니다.",
      "관련 테스트 정의는 총 24개입니다. Hermes 설정·동기 브리지 8개와 Toss 시세·거래량 처리 16개에 응답 시각과 미완성 봉 제외 검사가 포함됩니다.",
      "초기 Telegram 연동에서 동기 브리지를 거친 답변을 수신했습니다. 2026년 12월에는 대표 에이전트의 응답 지침과 정기 보고서 전달 설정에 Slack 전환을 반영했습니다.",
    ],
    limits: [
      "프로필과 조회 코드, 테스트는 AI가 작성했습니다. 직접 수신을 확인한 채널은 초기 Telegram입니다.",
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
