export type TBankAccountRes = {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  qrImageUrl: string | null;
  note: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type TReviewFormLinkRes = {
  id: string;
  title: string;
  url: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type THowItWorksVideoRes = {
  id: string;
  title: string;
  url: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  showOnHomePage: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TFestiveGreetingRes = {
  id: string;
  title: string;
  colorFrom: string;
  colorTo: string;
  greeting: string;
  pinyin: string | null;
  message: string | null;
  imageUrl: string | null;
  /** YYYY-MM-DD, inclusive, Myanmar time */
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TPrivacyPolicyRes = {
  locale: "en" | "mm";
  /** Editor HTML; "" when nothing has been written for the locale. */
  content: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type TFaqLocale = "en" | "mm";

export type TFaqRes = {
  id: string;
  questionEn: string;
  answerEn: string;
  /** null when not translated: the site then shows the English text. */
  questionMm: string | null;
  answerMm: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
