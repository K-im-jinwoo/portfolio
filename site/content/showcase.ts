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
    caption: 'Porta 화면',
    reason:
      'PC에서 실행한 AI가 승인을 기다리면 자리를 비운 동안에는 다음 작업을 진행하기 어려웠습니다.',
    result:
      '이제는 외출 중에도 휴대폰으로 PC의 AI 개발 작업을 확인하고 다음 단계를 승인합니다.',
  },
  {
    slug: 'toki-status-tray',
    short: 'Toki',
    title: 'Toki · AI 도구 모니터',
    art: 'toki',
    caption: 'Toki 화면 · 예시 데이터',
    reason:
      '여러 코딩 도구를 함께 쓰면서 작업이 끝났는지, 입력을 기다리는지 매번 창을 열어 봤습니다.',
    result:
      '메뉴 막대에서 여러 AI 코딩 도구의 작업 상태와 남은 사용량을 한 번에 확인할 수 있습니다.',
  },
  {
    slug: 'excel-data-converter',
    short: 'Excel 변환',
    title: 'Excel 코드 변환 자동화',
    art: 'excel',
    reason:
      'Excel에 적힌 업무 명칭을 내부 코드로 바꾸려고 파일마다 매크로를 넣고 변환 조건을 맞췄습니다.',
    result:
      '코드 변환 규칙을 저장해 다음 파일에 다시 쓰고, 일치하지 않는 항목은 출력 전에 확인할 수 있습니다.',
    note: '로컬 검증',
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
      '업무 내용을 직접 분류해 두고도 시간이 지나면 어디에 기록했는지 잊어버리곤 했습니다.',
    result:
      '텔레그램에서 이전 작업에 대해 질문하면 WIKI에서 찾은 답과 원문 출처를 함께 볼 수 있습니다.',
  },
  {
    slug: 'consumer-review-dashboard',
    short: '리뷰 분석',
    title: '소비자 리뷰 분석',
    art: 'reviews',
    reason:
      '대학 산학 과제로 소비자 리뷰 약 3만~4만 건을 직접 분류했습니다. 분석 탭을 오갈 때 차트가 겹치는 문제가 있었습니다.',
    result:
      '소비자 리뷰 분석 화면에서 탭을 바꿀 때 이전 차트를 지워 새 차트와 겹치지 않게 했습니다.',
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
      '시세를 조회할 때 중간 알림과 최종 답변이 따로 왔고, 저장된 보고서와 최신 시세를 구분하기도 어려웠습니다.',
    result:
      '시세를 물어보면 중간 알림 없이 조회 시각과 결과를 텔레그램 메시지 한 건으로 받습니다.',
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
