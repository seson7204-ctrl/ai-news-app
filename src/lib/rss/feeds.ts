export type FeedSource = {
  // articles.source 컬럼에 저장되는 이름
  name: string;
  url: string;
};

export const FEEDS: FeedSource[] = [
  {
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
  },
  {
    name: "The Verge AI",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
];

// 수집 대상 기간(시간)
export const WINDOW_HOURS = 24;

// 피드당 최대 저장 개수 (최신순)
export const MAX_PER_FEED = 20;
