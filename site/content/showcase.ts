import { getProjectBySlug } from './projects';

const cases = [
  {
    slug: 'qms-approval-system',
    short: 'QMS',
    title: '품질 검사와 승인',
    art: 'qms',
    wide: true,
    note: '운영 중 · 화면 개발',
    reason:
      '같은 검사표라도 누가 검토를 마쳤는지에 따라 다음에 승인할 사람이 달랐습니다.',
    result:
      '검사 단계와 권한에 따라 승인 버튼을 제어했습니다. 검사 상세 저장 후에는 승인 상태와 권한을 다시 조회합니다.',
  },
  {
    slug: 'production-quality-dashboard',
    short: '생산 현황',
    title: '생산·품질 대시보드',
    art: 'production',
    note: '웹 개발 중·AI 지원 / MES 적용',
    reason:
      '주간 계획표에서 어느 작업이 늦어지는지 알려면 호기별 일정을 하나씩 대조해야 했습니다.',
    result:
      '업체별로 어떤 불량이 많은지 비교하는 화면에서 조회값과 표시값을 대조했습니다.',
  },
  {
    slug: 'toki-status-tray',
    short: 'Toki',
    title: 'Toki · AI 도구 모니터',
    art: 'toki',
    caption: 'Toki 화면 · 예시 데이터',
    note: 'AI 구현 · v0.1.3 설치 확인',
    reason:
      '여러 AI 도구에 일을 맡기면 어느 창에서 제 답을 기다리는지 일일이 찾아야 했습니다.',
    result:
      'AI 도구가 제 답을 기다릴 때 트레이 아이콘에 우선 표시하도록 기준을 정했습니다.',
  },
  {
    slug: 'porta-mobile-remote',
    short: 'Porta',
    title: 'Porta',
    art: 'porta',
    wide: true,
    caption: 'Porta 초기 화면 · 예시 데이터',
    note: 'AI 구현 · 개인망 원격 웹앱',
    reason:
      'PC에서 코딩을 맡긴 AI가 승인을 요청하면 자리로 돌아갈 때까지 작업이 멈췄습니다.',
    result:
      '밖에서도 Mac의 AI 작업을 승인할 수 있도록 모바일 절차를 정하고, iPhone에서 응답 전달을 확인했습니다.',
  },
  {
    slug: 'wiki-knowledge-system',
    short: '개인 WIKI',
    title: '개인 WIKI',
    art: 'wiki',
    caption: '초기 질의 응답 기록',
    note: '개인 실사용 · AI 구현',
    reason:
      '예전에 내린 결정의 이유를 찾으려면 기록을 어느 폴더에 넣었는지부터 떠올려야 했습니다.',
    result:
      '메신저로 지난 결정을 찾을 때 AI가 근거 문서를 제시하도록 기준을 정하고 답을 원문과 대조했습니다.',
  },
  {
    slug: 'academic-transfer-workflow',
    short: '학사 시스템',
    title: '학사·입학 업무 시스템',
    art: 'academic',
    note: '운영 중 · 확정 절차 적용',
    reason:
      '학생 한 명의 성적과 등록 내역, 장학금 기록을 확인하려면 여러 화면을 오가야 했습니다.',
    result:
      '신입학·편입학 전형 화면 23곳에 결과 확정 후 수정을 제한하는 공통 규칙을 적용했습니다.',
  },
  {
    slug: 'consumer-review-dashboard',
    short: '리뷰 분석',
    title: '소비자 리뷰 분석',
    art: 'reviews',
    note: '리뷰 분류·차트 수정 참여',
    reason:
      '소비자 리뷰에서 자주 나오는 말이 칭찬인지 불만인지 알려면 관련 글을 하나씩 읽어야 했습니다.',
    result:
      '탭을 다시 열면 워드클라우드가 겹쳤습니다. 다시 그리기 전에 기존 SVG를 지우는 수정에 참여했습니다.',
  },
  {
    slug: 'market-research-agent',
    short: '시장 리서치',
    title: '시장 리서치 에이전트',
    art: 'market',
    note: '개인 실험 · AI 구현',
    reason:
      '지난 보고서의 종가와 방금 조회한 가격을 구분하기 어렵고, 조회 중에도 알림이 왔습니다.',
    result:
      '지난 종가와 구분하도록 현재가와 조회 시각을 한 답변에 담는 기준을 정했습니다.',
  },
];

// Keep summaries separate from the full case studies sent to detail pages.
export const showcase = cases.map(({ art, ...item }) => {
  const project = getProjectBySlug(item.slug);
  if (!project) throw new Error('Unknown portfolio project: ' + item.slug);
  return {
    ...item,
    image: '/projects/' + art + '.webp',
    caption: item.caption ?? '예시 자료',
    kind: project.projectKind,
    period: project.period.replace(' — ', ' ~ '),
  };
});
export type ShowcaseItem = (typeof showcase)[number];
