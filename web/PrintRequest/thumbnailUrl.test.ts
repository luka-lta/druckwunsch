import { describe, expect, it } from 'vitest';
import { toThumbnailSrcSet, toThumbnailUrl } from './thumbnailUrl';

const CDN_IMAGE = 'https://makerworld.bblmw.com/makerworld/model/US1234/design/2025-01-01_abc.jpg';

describe('toThumbnailUrl', () => {
  it('shouldAppendResizeParameterForMakerWorldCdn', () => {
    const url = toThumbnailUrl(CDN_IMAGE, 320);

    expect(url).toBe(`${CDN_IMAGE}?x-oss-process=image%2Fresize%2Cw_320%2Fformat%2Cwebp`);
  });

  it('shouldReplaceExistingResizeParameter', () => {
    const url = toThumbnailUrl(`${CDN_IMAGE}?x-oss-process=image/resize,w_1000`, 160);

    expect(new URL(url).searchParams.get('x-oss-process')).toBe('image/resize,w_160/format,webp');
  });

  it.each([
    ['foreign host', 'https://images.host.tld/model.jpg'],
    ['lookalike host', 'https://makerworld.bblmw.com.host.tld/model.jpg'],
    ['invalid url', 'not a url'],
    ['empty string', ''],
  ])('shouldKeepUrlUnchangedFor %s', (_case, imageUrl) => {
    expect(toThumbnailUrl(imageUrl, 320)).toBe(imageUrl);
  });
});

describe('toThumbnailSrcSet', () => {
  it('shouldListAllWidthsForMakerWorldCdn', () => {
    const srcSet = toThumbnailSrcSet(CDN_IMAGE);

    expect(srcSet?.split(', ').map((candidate) => candidate.split(' ')[1])).toEqual(['160w', '320w', '640w']);
  });

  it('shouldReturnNullForForeignHost', () => {
    expect(toThumbnailSrcSet('https://images.host.tld/model.jpg')).toBeNull();
  });
});
