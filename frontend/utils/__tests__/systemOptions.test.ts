import { describe, expect, it } from '@jest/globals';
import { getBatteryConfigurations, getPanelConfigurations } from '../systemOptions';

describe('system component options', () => {
  it('rounds panel counts up and flags options that exceed usable roof area', () => {
    const options = getPanelConfigurations(2.5, 12);

    expect(options[0].panelCount).toBe(7);
    expect(options[0].roofAreaM2).toBeCloseTo(13.3);
    expect(options[0].roofFit).toBe('Needs 1.3 m² more');
    expect(options[2].roofFit).toBe('Fits');
    expect(getPanelConfigurations(2.5)[0].roofFit).toBe('Fit not checked');
  });

  it('rounds battery unit counts up to meet the required capacity', () => {
    const options = getBatteryConfigurations(12.2);

    expect(options.map(option => option.unitCount)).toEqual([3, 3, 2]);
    expect(options.map(option => option.installedCapacity)).toEqual([15.36, 18, 20]);
  });
});
