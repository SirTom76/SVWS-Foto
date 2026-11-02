import { describe, it, expect, vi, afterEach } from 'vitest';
import { defaultConnection } from './default-connection';

afterEach(() => vi.unstubAllGlobals());

describe('defaultConnection', () => {
  it('füllt die Serveradresse mit der Herkunft der Web-App vor', () => {
    vi.stubGlobal('location', { protocol: 'https:', origin: 'https://schule.example' });
    expect(defaultConnection().baseUrl).toBe('https://schule.example');
  });

  it('füllt auch bei http: die Herkunft vor (gleicher Ursprung wie der Server)', () => {
    vi.stubGlobal('location', { protocol: 'http:', origin: 'http://schule.example:8080' });
    expect(defaultConnection().baseUrl).toBe('http://schule.example:8080');
  });

  it('nimmt bei file: nur das Schema', () => {
    vi.stubGlobal('location', { protocol: 'file:', origin: 'null' });
    expect(defaultConnection().baseUrl).toBe('https://');
  });
});
