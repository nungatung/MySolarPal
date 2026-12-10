import { describe, expect, it } from '@jest/globals';
import { estimateAnnualBillSavings } from '../billSavings';

describe('annual bill savings estimate', () => {
  it('uses the self-consumed solar generation and caps it at annual usage', () => {
    expect(estimateAnnualBillSavings(5000, 5000, 0.3, 60)).toBe(900);
    expect(estimateAnnualBillSavings(10000, 5000, 0.3, 100)).toBe(1500);
  });

  it('rejects invalid rate and self-consumption values', () => {
    expect(() => estimateAnnualBillSavings(6000, 5000, 0, 60)).toThrow(RangeError);
    expect(() => estimateAnnualBillSavings(6000, 5000, 0.3, 101)).toThrow(RangeError);
  });
});
