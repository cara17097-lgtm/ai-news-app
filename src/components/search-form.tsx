import Form from "next/form";

/**
 * 키워드 검색. GET 폼이라 Enter와 '검색' 버튼이 같은 방식으로 동작한다.
 * next/form이 클라이언트 이동으로 처리한다. 검색하면 1페이지로 돌아가고 카테고리는 유지한다.
 */
export function SearchForm({
  query,
  category,
}: {
  query: string;
  category: string | null;
}) {
  return (
    <Form action="/dashboard" role="search" className="flex gap-2 sm:order-2 sm:w-72 sm:shrink-0">
      {category && <input type="hidden" name="category" value={category} />}
      <input
        // 검색어가 바뀌면(초기화 등) 입력창도 새 값으로 다시 만든다.
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        maxLength={100}
        placeholder="키워드로 뉴스 검색"
        aria-label="키워드 검색"
        className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 sm:h-9 dark:border-zinc-700 dark:bg-zinc-900"
      />
      <button
        type="submit"
        className="inline-flex h-10 shrink-0 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:h-9 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        검색
      </button>
    </Form>
  );
}
