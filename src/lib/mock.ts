export type Work = {
  id: string;
  slug: string;
  title: string;
  creator: string;
  tag: string;
  score: number;
  price: string;
  note: string;
  affiliateUrl: string | null;
  imageUrl: string | null;
  publishedAt: string | null;
  platform: string;
  platformSlug: string;
  isIndie: boolean;
  sampleUrl: string | null;
  durationMinutes: number | null;
  floorSlug: string | null;
  rating?: number | null;
  listPrice?: number | null;
  saleEndsAt?: string | null;
  reviewComment?: string | null;
  priceYen?: number | null;
  creatorSlug?: string | null;
  genres?: { name: string; slug: string }[];
  updatedAt?: string | null;
  priceFetchedAt?: string | null;
  reviewCount?: number | null;
  campaignTitle?: string | null;
  saleStartsAt?: string | null;
  previousPrice?: number | null;
  lowestPrice?: number | null;
  priceDroppedAt?: string | null;
  discountPercent?: number | null;
  sourceRank?: number | null;
  sourceRankType?: string | null;
};

export type MockCreator = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  affiliateUrl: string | null;
  imageUrl: string | null;
  imagePermission: boolean;
  platformSlug: string | null;
  isFeatured: boolean;
};

export type MockGenre = {
  id: string;
  name: string;
  slug: string;
  pcolleCategoryId: number | null;
  workCount: number;
  isFeatured: boolean;
  featuredDescription: string | null;
};

const now = Date.now();

function daysAgo(days: number) {
  return new Date(now - days * 86400000).toISOString();
}

export const mockWorks: Work[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "atelier-night-letter",
    title: "夜のアトリエ便り",
    creator: "Studio M.",
    tag: "新着",
    score: 94,
    price: "¥1,980",
    note: "同人サークルの新作。構図と物語のバランスが良い注目作です。",
    affiliateUrl: "https://www.dmm.co.jp/",
    imageUrl: null,
    publishedAt: daysAgo(1),
    platform: "FANZA",
    platformSlug: "fanza",
    isIndie: false,
    sampleUrl: "mock-sample",
    durationMinutes: 28,
    floorSlug: "digital_doujin",
    priceYen: 1980,
    rating: 4.6,
    listPrice: 2480,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "studio-m",
    reviewCount: 128,
    campaignTitle: "冬のセール",
    saleEndsAt: new Date(Date.now() + 2 * 86400000).toISOString(),
    previousPrice: 2480,
    lowestPrice: 1980,
    priceDroppedAt: daysAgo(0),
    discountPercent: 20,
    sourceRank: 3,
    sourceRankType: "rank",
    genres: [{ name: "同人", slug: "doujin" }],
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "quiet-room-diary",
    title: "静かな部屋の日記",
    creator: "Creator A",
    tag: "急上昇",
    score: 91,
    price: "¥1,480",
    note: "個人撮影の話題作。サイト内の反応が伸びています。",
    affiliateUrl: "https://www.pcolle.com/",
    imageUrl: null,
    publishedAt: daysAgo(2),
    platform: "Pcolle",
    platformSlug: "pcolle",
    isIndie: true,
    sampleUrl: "mock-sample",
    durationMinutes: 42,
    floorSlug: null,
    priceYen: 1480,
    rating: 4.4,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "creator-a",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "after-rain-sketch",
    title: "雨上がりのスケッチ",
    creator: "Creator B",
    tag: "おすすめ",
    score: 88,
    price: "¥980",
    note: "価格とのバランスが良く、初めて見る人にも選びやすい作品。",
    affiliateUrl: "https://www.fc2.com/",
    imageUrl: null,
    publishedAt: daysAgo(4),
    platform: "FC2",
    platformSlug: "fc2-content-market",
    isIndie: true,
    sampleUrl: "mock-sample",
    durationMinutes: 18,
    floorSlug: null,
    priceYen: 980,
    priceFetchedAt: daysAgo(1),
    creatorSlug: "creator-b",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    slug: "myfans-creator-note",
    title: "クリエイター限定ノート",
    creator: "Creator C",
    tag: "発見",
    score: 86,
    price: "¥1,280",
    note: "MyFansで公開中のクリエイター作品。許可済みサムネイルのみ掲載します。",
    affiliateUrl: "https://myfans.jp/",
    imageUrl: null,
    publishedAt: daysAgo(3),
    platform: "MyFans",
    platformSlug: "myfans",
    isIndie: true,
    sampleUrl: null,
    durationMinutes: null,
    floorSlug: null,
    priceYen: 1280,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "creator-c",
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    slug: "paper-moon-circle",
    title: "紙の月とサークルノート",
    creator: "Circle Lumen",
    tag: "同人",
    score: 84,
    price: "¥770",
    note: "FANZA同人の読みやすい一冊。新着棚でも確認できます。",
    affiliateUrl: "https://www.dmm.co.jp/",
    imageUrl: null,
    publishedAt: daysAgo(6),
    platform: "FANZA",
    platformSlug: "fanza",
    isIndie: false,
    sampleUrl: "mock-sample",
    durationMinutes: 16,
    floorSlug: "videoa",
    priceYen: 770,
    listPrice: 990,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "circle-lumen",
    reviewCount: 42,
    rating: 4.3,
    campaignTitle: "週末セール",
    saleEndsAt: new Date(Date.now() + 18 * 36e5).toISOString(),
    previousPrice: 990,
    lowestPrice: 770,
    priceDroppedAt: daysAgo(0),
    discountPercent: 22,
    sourceRank: 8,
    sourceRankType: "rank",
    genres: [{ name: "同人", slug: "doujin" }],
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    slug: "window-light-study",
    title: "窓辺の光スタディ",
    creator: "Creator D",
    tag: "サンプルあり",
    score: 82,
    price: "¥1,280",
    note: "公式サンプルがある個人作品。購入前に雰囲気を確認できます。",
    affiliateUrl: "https://www.pcolle.com/",
    imageUrl: null,
    publishedAt: daysAgo(8),
    platform: "Pcolle",
    platformSlug: "pcolle",
    isIndie: true,
    sampleUrl: "mock-sample",
    durationMinutes: 35,
    floorSlug: null,
    priceYen: 1280,
    priceFetchedAt: daysAgo(1),
    creatorSlug: "creator-d",
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    slug: "soft-focus-walk",
    title: "ソフトフォーカスの散歩道",
    creator: "Creator A",
    tag: "新着",
    score: 80,
    price: "¥500",
    note: "低価格帯の個人作品。ランキングの価格フィルタ対象です。",
    affiliateUrl: "https://www.fc2.com/",
    imageUrl: null,
    publishedAt: daysAgo(0),
    platform: "FC2",
    platformSlug: "fc2-content-market",
    isIndie: true,
    sampleUrl: null,
    durationMinutes: 12,
    floorSlug: "videoc",
    priceYen: 500,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "creator-a",
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    slug: "myfans-evening-stream",
    title: "夕方の配信アーカイブ",
    creator: "Creator C",
    tag: "MyFans",
    score: 79,
    price: "¥1,500",
    note: "手動登録したMyFans作品。販売ページはアフィリエイトリンクです。",
    affiliateUrl: "https://myfans.jp/",
    imageUrl: null,
    publishedAt: daysAgo(5),
    platform: "MyFans",
    platformSlug: "myfans",
    isIndie: true,
    sampleUrl: null,
    durationMinutes: null,
    floorSlug: null,
    priceYen: 1500,
    priceFetchedAt: daysAgo(0),
    creatorSlug: "creator-c",
  },
];

export const mockCreators: MockCreator[] = [
  {
    id: "c1111111-1111-4111-8111-111111111111",
    name: "Studio M.",
    slug: "studio-m",
    description: "同人サークル。物語性のある作品を継続して発表しています。",
    affiliateUrl: null,
    imageUrl: null,
    imagePermission: false,
    platformSlug: "fanza",
    isFeatured: false,
  },
  {
    id: "c2222222-2222-4222-8222-222222222222",
    name: "Creator A",
    slug: "creator-a",
    description: "個人撮影クリエイター。新作の反応が安定しています。",
    affiliateUrl: null,
    imageUrl: null,
    imagePermission: false,
    platformSlug: "pcolle",
    isFeatured: false,
  },
  {
    id: "c3333333-3333-4333-8333-333333333333",
    name: "Creator B",
    slug: "creator-b",
    description: "価格を抑えた作品が多く、初めての人にも選びやすい作家です。",
    affiliateUrl: null,
    imageUrl: null,
    imagePermission: false,
    platformSlug: "fc2-content-market",
    isFeatured: false,
  },
  {
    id: "c4444444-4444-4444-8444-444444444444",
    name: "Creator C",
    slug: "creator-c",
    description: "MyFansで活動するクリエイター。掲載は許可済み素材のみです。",
    affiliateUrl: "https://myfans.jp/",
    imageUrl: null,
    imagePermission: false,
    platformSlug: "myfans",
    isFeatured: true,
  },
  {
    id: "c5555555-5555-4555-8555-555555555555",
    name: "Circle Lumen",
    slug: "circle-lumen",
    description: "FANZA同人のサークル。読みやすい短編が中心です。",
    affiliateUrl: null,
    imageUrl: null,
    imagePermission: false,
    platformSlug: "fanza",
    isFeatured: false,
  },
  {
    id: "c6666666-6666-4666-8666-666666666666",
    name: "Creator D",
    slug: "creator-d",
    description: "公式サンプル付きの個人作品を公開しています。",
    affiliateUrl: "https://myfans.jp/",
    imageUrl: null,
    imagePermission: false,
    platformSlug: "myfans",
    isFeatured: true,
  },
];

export const mockGenres: MockGenre[] = [
  {
    id: "g1111111-1111-4111-8111-111111111111",
    name: "同人",
    slug: "doujin",
    pcolleCategoryId: null,
    workCount: 2,
    isFeatured: true,
    featuredDescription: "FANZA同人を中心に、いま見つけたい作品をピックアップ。",
  },
  {
    id: "g2222222-2222-4222-8222-222222222222",
    name: "個人撮影",
    slug: "indie",
    pcolleCategoryId: 0,
    workCount: 4,
    isFeatured: false,
    featuredDescription: null,
  },
  {
    id: "g3333333-3333-4333-8333-333333333333",
    name: "コスプレ",
    slug: "cosplay",
    pcolleCategoryId: null,
    workCount: 1,
    isFeatured: false,
    featuredDescription: null,
  },
  {
    id: "g4444444-4444-4444-8444-444444444444",
    name: "ファンクラブ",
    slug: "fanclub",
    pcolleCategoryId: null,
    workCount: 2,
    isFeatured: false,
    featuredDescription: null,
  },
];

export const mockGenreWorkSlugs: Record<string, string[]> = {
  doujin: ["atelier-night-letter", "paper-moon-circle"],
  indie: [
    "quiet-room-diary",
    "after-rain-sketch",
    "window-light-study",
    "soft-focus-walk",
  ],
  cosplay: ["quiet-room-diary"],
  fanclub: ["myfans-creator-note", "myfans-evening-stream"],
};

export function mockWorksSortedByScore() {
  return [...mockWorks].sort((a, b) => b.score - a.score);
}

export function mockLatestWorks() {
  return [...mockWorks].sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });
}
