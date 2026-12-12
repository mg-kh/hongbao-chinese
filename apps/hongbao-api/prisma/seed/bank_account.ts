import { PrismaClient } from '@prisma/client';

export type SeedBankAccount = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  note?: string;
};

export const SEED_BANK_ACCOUNTS: SeedBankAccount[] = [
  {
    bankName: 'KBZ Pay',
    accountName: 'Kaung Htet Lynn',
    accountNumber: '09972316825',
  },
];

/**
 * -----------------------
 * Seed bank accounts
 * -----------------------
 * Payment accounts shown at checkout, active and in list order. Matches an
 * existing account by bank name + account number, so it is safe to run again.
 */
export async function seedBankAccounts(
  prisma: PrismaClient,
  accounts: SeedBankAccount[] = SEED_BANK_ACCOUNTS,
) {
  for (const [sortOrder, seed] of accounts.entries()) {
    const data = { ...seed, isActive: true, sortOrder };
    const existing = await prisma.bankAccount.findFirst({
      where: { bankName: seed.bankName, accountNumber: seed.accountNumber },
      select: { id: true },
    });
    if (existing) {
      await prisma.bankAccount.update({ where: { id: existing.id }, data });
    } else {
      await prisma.bankAccount.create({ data });
    }
  }
  console.log(`Seeded ${accounts.length} bank accounts`);
}
