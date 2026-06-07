import { describe, expect, it } from 'vitest';

import { fileToBase64 } from './fileToBase64';

describe('fileToBase64', () => {
  it('converts file to base64 data url', async () => {
    const file = new File(['test image content'], 'avatar.png', {
      type: 'image/png',
    });

    const result = await fileToBase64(file);

    expect(result.startsWith('data:image/png;base64,')).toBe(true);
  });
});
