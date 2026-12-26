export interface QuestionOwner {
  name: string;
  reputation: number | null;
  avatar: string;
  link: string;
}

export interface Question {
  id: number;
  title: string;
  link: string;
  tags: string[];
  score: number;
  answers: number;
  views: number;
  isAnswered: boolean;
  hasAccepted: boolean;
  createdAt: number;
  lastActivityAt: number;
  owner: QuestionOwner;
}

export type SortKey = "votes" | "activity" | "creation" | "hot";
export type PeriodKey = "all" | "month" | "week";
export type AnsweredFilter = "all" | "answered" | "unanswered";

export interface QuestionQuery {
  tag: string;
  sort: SortKey;
  period: PeriodKey;
  page: number;
}

export interface QuestionPage {
  questions: Question[];
  hasMore: boolean;
  quotaRemaining: number | null;
}

export type ViewId = "radar" | "favoritos";
