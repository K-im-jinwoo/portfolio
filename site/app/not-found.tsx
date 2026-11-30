export default function NotFound() {
  return (
    <main className="site-container min-h-[60vh] py-14 sm:py-20">
      <p className="text-sm font-semibold text-[var(--secondary-ink)]">404</p>
      <h1 className="page-title mt-3">
        페이지를 찾을 수 없습니다.
      </h1>
      <p className="mt-5 text-base text-[var(--secondary-ink)]">
        주소가 변경되었거나 존재하지 않는 프로젝트입니다.
      </p>
      <a
        href="/"
        className="action-link mt-6"
      >
        홈으로 돌아가기
      </a>
    </main>
  );
}
