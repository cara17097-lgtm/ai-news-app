// 가져오기 기능(단계 4) 구현 전까지 비활성화
export function ImportButton({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  return (
    <button
      type="button"
      disabled
      title="준비 중"
      className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 sm:h-9 sm:px-4 dark:bg-indigo-500 dark:hover:bg-indigo-400"
    >
      {compactOnMobile ? (
        <>
          <span className="sm:hidden">가져오기</span>
          <span className="hidden sm:inline">뉴스 가져오기</span>
        </>
      ) : (
        "뉴스 가져오기"
      )}
    </button>
  );
}
