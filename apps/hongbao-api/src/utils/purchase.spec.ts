import { generateOrderNo, perTimeToDurationDays } from './purchase';

describe('perTimeToDurationDays', () => {
  it('converts months to 30-day blocks', () => {
    expect(perTimeToDurationDays(1)).toBe(30);
    expect(perTimeToDurationDays(6)).toBe(180);
  });

  it('treats 0, null and undefined as lifetime access', () => {
    expect(perTimeToDurationDays(0)).toBeNull();
    expect(perTimeToDurationDays(null)).toBeNull();
    expect(perTimeToDurationDays(undefined)).toBeNull();
  });
});

describe('generateOrderNo', () => {
  it('matches the HB-yyyyMMdd-XXXXXXXX format', () => {
    expect(generateOrderNo()).toMatch(/^HB-\d{8}-[0-9A-F]{8}$/);
  });
});
