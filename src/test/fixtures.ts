export function rawQuestion(overrides: Record<string, unknown> = {}) {
  return {
    tags: ["typescript", "interface", "typescript-types"],
    owner: {
      account_id: 144706,
      reputation: 21719,
      user_id: 353953,
      user_type: "registered",
      profile_image: "https://example.com/avatar.jpg",
      display_name: "Mohammed Thabet",
      link: "https://stackoverflow.com/users/353953/mohammed-thabet",
    },
    is_answered: true,
    view_count: 1143892,
    accepted_answer_id: 37233777,
    answer_count: 25,
    score: 2813,
    last_activity_date: 1785168250,
    creation_date: 1463277232,
    question_id: 37233735,
    link: "https://stackoverflow.com/questions/37233735/interfaces-vs-types-in-typescript",
    title: "Interfaces vs Types in TypeScript",
    ...overrides,
  };
}

export const rawQuestions = [
  rawQuestion(),
  rawQuestion({
    question_id: 12694530,
    title: "What is TypeScript and why should I use it instead of JavaScript?",
    tags: ["javascript", "typescript"],
    score: 1941,
    answer_count: 5,
    view_count: 698695,
  }),
  rawQuestion({
    question_id: 43000001,
    title: "How to type a React component with generics &amp; hooks?",
    tags: ["reactjs", "typescript"],
    score: 120,
    answer_count: 0,
    is_answered: false,
    accepted_answer_id: undefined,
    view_count: 5400,
  }),
  rawQuestion({
    question_id: 43000002,
    title: "Angular signals vs RxJS",
    tags: ["angular", "rxjs"],
    score: 80,
    answer_count: 3,
    is_answered: true,
    accepted_answer_id: undefined,
    owner: { display_name: "Ana &lt;dev&gt;" },
  }),
];

export function questionsResponse(items: unknown[] = rawQuestions, hasMore = true) {
  return { items, has_more: hasMore, quota_max: 300, quota_remaining: 287 };
}
