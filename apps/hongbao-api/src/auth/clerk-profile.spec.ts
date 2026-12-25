import { type User as ClerkUser, type UserJSON } from '@clerk/backend';
import { profileFromClerkUser, profileFromUserJSON } from './clerk-profile';

describe('clerk-profile (H3, H4, M3)', () => {
  it('takes the primary email and whether Clerk verified it', () => {
    const profile = profileFromUserJSON({
      id: 'user_1',
      email_addresses: [
        {
          id: 'e0',
          email_address: 'old@example.com',
          verification: { status: 'verified' },
        },
        {
          id: 'e1',
          email_address: 'new@example.com',
          verification: { status: 'unverified' },
        },
      ],
      primary_email_address_id: 'e1',
      first_name: 'Mya',
      last_name: null,
      username: null,
      has_image: false,
      image_url: 'https://img.clerk.com/x',
    } as unknown as UserJSON);

    expect(profile).toMatchObject({
      email: 'new@example.com',
      emailVerified: false,
      imageUrl: null,
      name: 'Mya',
    });
  });

  it('has no email for a phone-only user', () => {
    const profile = profileFromClerkUser({
      id: 'user_1',
      emailAddresses: [],
      primaryEmailAddressId: null,
      firstName: null,
      lastName: null,
      username: null,
      hasImage: false,
      imageUrl: '',
    } as unknown as ClerkUser);

    expect(profile.email).toBeUndefined();
    expect(profile.emailVerified).toBe(false);
    expect(profile.name).toBe('User');
  });
});
