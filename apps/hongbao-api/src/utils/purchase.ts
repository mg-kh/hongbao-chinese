import { randomBytes } from 'crypto';
import { format } from 'date-fns';

// e.g. HB-20261024-9F3A1C7B; uniqueness is enforced by Purchase.orderNo @unique.
export const generateOrderNo = () =>
  `HB-${format(new Date(), 'yyyyMMdd')}-${randomBytes(4).toString('hex').toUpperCase()}`;
