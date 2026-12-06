import { describe, expect, it } from 'vitest';
import { concentric, LIST_INSET, listRadius, rowHalfHeight, rowRadius } from './concentric';

describe('concentric', () => {
  it('is the outer radius minus the inset, never below 0', () => {
    expect(concentric('5px', '10px')).toBe('max(0px, calc(10px - 5px))');
  });
});

describe('listRadius', () => {
  it('keeps the radius token while a row can follow it, and stops at half a row plus the inset', () => {
    // min() keeps the token below the cap: the Sereno look is the same pixels as before
    expect(listRadius('19px', '10px')).toBe(`min(10px, calc(19px + ${LIST_INSET}))`);
  });

  it('has half a row as its padding plus half of its line', () => {
    expect(rowHalfHeight('8px')).toBe('calc(8px + 1em * var(--leading-normal) / 2)');
  });
});

describe('rowRadius', () => {
  it('is the radius token, as far as half a row, which is a pill', () => {
    expect(rowRadius('19px', '10px')).toBe('min(10px, 19px)');
  });

  it('is the list radius minus the inset where the list is capped, so the pill is concentric with it', () => {
    // list = min(token, half + inset), row = min(token, half): above the cap they differ by exactly the inset
    expect(listRadius('19px', '30px')).toBe(`min(30px, calc(19px + ${LIST_INSET}))`);
    expect(rowRadius('19px', '30px')).toBe('min(30px, 19px)');
  });
});
