import { generateOrderNo } from './purchase';

describe('generateOrderNo', () => {
  it('matches the HB-yyyyMMdd-XXXXXXXX format', () => {
    expect(generateOrderNo()).toMatch(/^HB-\d{8}-[0-9A-F]{8}$/);
  });
});
