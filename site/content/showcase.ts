import { getProjectBySlug } from './projects';

const cases = [
  {
    slug: 'qms-approval-system',
    short: 'QMS',
    title: '품질 검사와 승인',
    art: 'qms',
    reason:
      '검사 결과를 검토할 때 담당자의 권한과 진행 단계에 따라 승인할 수 있는 항목이 달랐습니다.',
    result:
      '검사 단계와 담당자 권한에 맞는 승인 버튼만 활성화해 지금 처리할 수 있는 일을 구분했습니다.',
  },
  {
    slug: 'production-quality-dashboard',
    short: '생산 현황',
    title: '생산·품질 대시보드',
    art: 'production',
    reason:
      '현장에서 공정별 실적과 불량 유형, 납기 지연을 확인할 수 있는 화면이 필요했습니다.',
    result:
      '현장 태블릿에서 납기가 임박했거나 지난 작업을 구분할 수 있도록 주간 일정에 색으로 표시했습니다.',
    note: '개발 중',
  },
  {
    slug: 'porta-mobile-remote',
    short: 'Porta',
    title: 'Porta',
    art: 'porta',
    caption: 'Porta 초기 화면 · 예시 데이터',
    reason:
      'PC에서 코딩을 맡긴 AI가 승인을 요청하면 자리로 돌아갈 때까지 작업이 멈췄습니다.',
    result:
      '휴대폰으로 변경 내용을 읽고 승인하거나, 같은 작업에 추가 요청을 보냅니다.',
  },
  {
    slug: 'toki-status-tray',
    short: 'Toki',
    title: 'Toki · AI 도구 모니터',
    art: 'toki',
    caption: 'Toki 화면 · 예시 데이터',
    reason:
      '여러 AI 도구에 일을 맡기면 어느 창에서 제 답을 기다리는지 일일이 찾아야 했습니다.',
    result:
      '메뉴 막대의 아이콘으로 응답이 필요한지 알아보고, 한 번 열어 도구별 남은 사용량을 비교합니다.',
  },
  {
    slug: 'academic-transfer-workflow',
    short: '학사 시스템',
    title: '학사·입학 업무 시스템',
    art: 'academic',
    reason:
      '학생 한 명의 학적, 성적, 장학 내역을 확인하려면 여러 화면을 오가야 했습니다.',
    result:
      '여러 화면에 흩어진 학생 정보를 한곳에서 볼 수 있도록 16개 탭으로 구성한 통합 조회 화면 개발에 참여했습니다.',
  },
  {
    slug: 'wiki-knowledge-system',
    short: '개인 WIKI',
    title: '개인 WIKI',
    art: 'wiki',
    caption: '초기 질의 응답 기록',
    reason:
      '예전에 내린 결정의 이유를 찾으려면 기록을 어느 폴더에 넣었는지부터 떠올려야 했습니다.',
    result:
      '메신저에서 질문하면 답과 원문 위치를 함께 볼 수 있고, 새 메모도 대화 중에 바로 남깁니다.',
  },
  {
    slug: 'consumer-review-dashboard',
    short: '리뷰 분석',
    title: '소비자 리뷰 분석',
    art: 'reviews',
    reason:
      '소비자 리뷰에서 자주 나오는 말이 칭찬인지 불만인지 알려면 관련 글을 하나씩 읽어야 했습니다.',
    result:
      '리뷰를 분류해 긍정과 부정 의견에서 어떤 표현이 자주 나오는지 한 화면에서 비교할 수 있게 했습니다.',
  },
  {
    slug: 'excel-export-optimization',
    short: '이미지 출력',
    title: 'Excel 이미지 출력 개선',
    art: 'export',
    reason:
      '고해상도 사진을 한 셀에 여러 장 넣으면 메모리가 부족하거나 사진 위치가 어긋났습니다.',
    result:
      '사진을 미리 줄여 셀 안에 나란히 배치하는 방식으로 Excel 출력 기능을 개선하고 결과를 확인했습니다.',
  },
  {
    slug: 'market-research-agent',
    short: '시장 리서치',
    title: '시장 리서치 에이전트',
    art: 'market',
    reason:
      '지난 보고서의 종가와 방금 조회한 가격을 구분하기 어렵고, 조회 중에도 알림이 왔습니다.',
    result:
      '질문 한 번으로 현재가와 평소 대비 거래량을 조회 시각과 함께 한 답변에서 확인합니다.',
    note: '조회 전용',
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
