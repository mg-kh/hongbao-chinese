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
