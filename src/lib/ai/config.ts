/** Claude 처리 설정. 모델·상한·동시성은 여기서만 바꾼다. */
export const AI_MODEL = "claude-haiku-5-5";

/** 가져오기 1회에 Claude로 처리할 기사 상한. 남은 기사는 다음 가져오기에서 이어서 처리한다. */
export const MAX_ARTICLES_PER_RUN = 20;

/** Claude 동시 호출 수 (PRD 8: 3~5건) */
export const CONCURRENCY = 4;

/** 기사 1건 호출 제한 시간 */
export const CALL_TIMEOUT_MS = 30_000;

export const MAX_OUTPUT_TOKENS = 1024;

export const TITLE_KO_MAX = 200;
export const SUMMARY_KO_MAX = 800;
