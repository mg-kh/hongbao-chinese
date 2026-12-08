import { isEnrollmentActive, enrollmentUniqueWhere } from './enrollment';

describe('isEnrollmentActive', () => {
  const now = new Date('2026-06-01T00:00:00Z');
  const future = new Date('2026-07-01T00:00:00Z');
  const past = new Date('2026-05-01T00:00:00Z');

  it('accepts an approved lifetime enrollment', () => {
    expect(
      isEnrollmentActive({ status: 'APPROVED', expiredAt: null }, now),
    ).toBe(true);
  });

  it('accepts an approved enrollment that has not expired', () => {
    expect(
      isEnrollmentActive({ status: 'APPROVED', expiredAt: future }, now),
    ).toBe(true);
  });

  it('rejects an approved enrollment past its expiry', () => {
    expect(
      isEnrollmentActive({ status: 'APPROVED', expiredAt: past }, now),
    ).toBe(false);
  });

  it('rejects pending enrollments and missing ones', () => {
    expect(
      isEnrollmentActive({ status: 'PENDING', expiredAt: null }, now),
    ).toBe(false);
    expect(isEnrollmentActive(null, now)).toBe(false);
    expect(isEnrollmentActive(undefined, now)).toBe(false);
  });
});

describe('enrollmentUniqueWhere', () => {
  it('builds the compound key for each product type', () => {
    expect(enrollmentUniqueWhere('u1', { courseId: 'c1' })).toEqual({
      userId_courseId: { userId: 'u1', courseId: 'c1' },
    });
    expect(enrollmentUniqueWhere('u1', { mockTestId: 'm1' })).toEqual({
      userId_mockTestId: { userId: 'u1', mockTestId: 'm1' },
    });
    expect(enrollmentUniqueWhere('u1', { flashcardId: 'f1' })).toEqual({
      userId_flashcardId: { userId: 'u1', flashcardId: 'f1' },
    });
  });
});
