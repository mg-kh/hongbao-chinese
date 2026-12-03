/** Active account from the public `bank-accounts` endpoint. */
export type TPublicBankAccount = {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  qrImageUrl: string | null;
  note: string | null;
};
