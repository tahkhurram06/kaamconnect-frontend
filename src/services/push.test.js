import { describe, it, expect } from 'vitest';
import { urlBase64ToUint8Array } from './push.js';

describe('urlBase64ToUint8Array', () => {
  it('turns the server\'s base64url VAPID key into the bytes the browser needs', () => {
    // "hello" = aGVsbG8 in unpadded base64url
    expect(Array.from(urlBase64ToUint8Array('aGVsbG8'))).toEqual([104, 101, 108, 108, 111]);
  });

  it('handles the - and _ characters of base64url', () => {
    // bytes [251, 255, 191] encode to "-_-_" in base64url ("+/+/" in plain base64)
    expect(Array.from(urlBase64ToUint8Array('-_-_'))).toEqual([251, 255, 191]);
  });
});
