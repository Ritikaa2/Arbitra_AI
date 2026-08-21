import request from 'supertest';
import app from '../src/app.js';
import { validateImageBuffer } from '../src/middleware/upload.middleware.js';
import sharp from 'sharp';

describe('Photo Validation & Upload Handling', () => {
  let validImageBuffer;

  beforeAll(async () => {
    // Generate valid 400x500 test image
    validImageBuffer = await sharp({
      create: {
        width: 400,
        height: 500,
        channels: 3,
        background: { r: 50, g: 100, b: 150 },
      },
    })
      .jpeg()
      .toBuffer();
  });

  it('validateImageBuffer - should successfully extract dimensions from valid image', async () => {
    const metadata = await validateImageBuffer(validImageBuffer);
    expect(metadata.width).toBe(400);
    expect(metadata.height).toBe(500);
    expect(metadata.format).toBe('jpeg');
  });

  it('validateImageBuffer - should reject corrupted or empty buffer', async () => {
    const corruptedBuffer = Buffer.from('not an image data at all');
    await expect(validateImageBuffer(corruptedBuffer)).rejects.toThrow();
  });

  it('validateImageBuffer - should reject images with resolution below 100x100', async () => {
    const tinyBuffer = await sharp({
      create: {
        width: 50,
        height: 50,
        channels: 3,
        background: { r: 0, g: 0, b: 0 },
      },
    })
      .jpeg()
      .toBuffer();

    await expect(validateImageBuffer(tinyBuffer)).rejects.toThrow();
  });
});
