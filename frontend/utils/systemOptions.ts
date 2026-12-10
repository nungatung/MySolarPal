const panelOptions = [
  { wattage: 400, footprintM2: 1.9 },
  { wattage: 450, footprintM2: 2.0 },
  { wattage: 500, footprintM2: 2.2 },
];

const batteryModuleSizes = [5.12, 6, 10];

export function getPanelConfigurations(
  systemSizeKw: number,
  usableRoofSpaceM2?: number,
) {
  return panelOptions.map(option => {
    const panelCount = Math.ceil(systemSizeKw * 1000 / option.wattage);
    const arraySizeKw = panelCount * option.wattage / 1000;
    const roofAreaM2 = panelCount * option.footprintM2;
    const roofFit = usableRoofSpaceM2 === undefined
      ? 'Fit not checked'
      : roofAreaM2 <= usableRoofSpaceM2
        ? 'Fits'
        : `Needs ${(roofAreaM2 - usableRoofSpaceM2).toFixed(1)} m² more`;
    return { ...option, panelCount, arraySizeKw, roofAreaM2, roofFit };
  });
}

export function getBatteryConfigurations(requiredCapacityKwh: number) {
  return batteryModuleSizes.map(moduleSize => {
    const unitCount = Math.ceil(requiredCapacityKwh / moduleSize);
    return {
      moduleSize,
      unitCount,
      installedCapacity: unitCount * moduleSize,
    };
  });
}
