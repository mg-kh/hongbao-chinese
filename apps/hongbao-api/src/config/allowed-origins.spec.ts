import { getAllowedOrigins } from './allowed-origins';

describe('getAllowedOrigins (L1)', () => {
  it('reads a comma-separated list and drops trailing slashes', () => {
    expect(
      getAllowedOrigins(' https://a.example.com/ ,http://localhost:3000'),
    ).toEqual(['https://a.example.com', 'http://localhost:3000']);
  });

  it('falls back to the default web origins', () => {
    expect(getAllowedOrigins(undefined)).toContain(
      'https://hongbao-chinese.vercel.app',
    );
    expect(getAllowedOrigins(' , ')).toContain('http://localhost:3000');
  });
});
