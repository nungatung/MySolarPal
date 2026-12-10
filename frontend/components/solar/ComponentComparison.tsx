import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { solarTheme } from '@/constants/SolarTheme';
import {
  getBatteryConfigurations,
  getPanelConfigurations,
} from '@/utils/systemOptions';

type Props = {
  systemSizeKw: number;
  batteryCapacityKwh: number;
  roofSpaceM2?: number;
  wide: boolean;
};

export default function ComponentComparison({
  systemSizeKw,
  batteryCapacityKwh,
  roofSpaceM2,
  wide,
}: Props) {
  const panels = getPanelConfigurations(systemSizeKw, roofSpaceM2);
  const batteries = getBatteryConfigurations(batteryCapacityKwh);

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text style={styles.title}>Compare component options</Text>
        <Text style={styles.subtitle}>Illustrative sizes for this system</Text>
      </View>

      <Text style={styles.groupTitle}>Panel configurations</Text>
      <View style={[styles.grid, wide && styles.gridWide]}>
        {panels.map(panel => {
          const fits = roofSpaceM2 !== undefined && panel.roofAreaM2 <= roofSpaceM2;
          return (
            <View
              key={panel.wattage}
              style={[styles.option, wide && styles.optionWide]}>
              <Text style={styles.capacity}>{panel.wattage} W</Text>
              <Text style={styles.unitLabel}>panel modules</Text>
              <View style={styles.measure}>
                <Text style={styles.count}>{panel.panelCount}</Text>
                <Text style={styles.measureUnit}>panels</Text>
              </View>
              <Text style={styles.detail}>
                {panel.arraySizeKw.toFixed(2)} kW array
              </Text>
              <Text style={styles.detail}>
                About {panel.roofAreaM2.toFixed(1)} m² of panel area
              </Text>
              <Text style={[
                styles.fit,
                fits ? styles.fitYes : styles.fitNeutral,
              ]}>
                {panel.roofFit}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[styles.groupTitle, styles.batteryHeading]}>
        Battery module configurations
      </Text>
      <View style={[styles.grid, wide && styles.gridWide]}>
        {batteries.map(battery => (
          <View
            key={battery.moduleSize}
            style={[styles.option, wide && styles.optionWide]}>
            <Text style={styles.capacity}>
              {battery.moduleSize} kWh
            </Text>
            <Text style={styles.unitLabel}>nominal per module</Text>
            <View style={styles.measure}>
              <Text style={styles.count}>{battery.unitCount}</Text>
              <Text style={styles.measureUnit}>
                {battery.unitCount === 1 ? 'unit' : 'units'}
              </Text>
            </View>
            <Text style={styles.detail}>
              {battery.installedCapacity.toFixed(2)} kWh installed
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.note}>
        Counts round up to meet the estimate. Roof setbacks and product compatibility are not modeled.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    padding: solarTheme.space.lg,
  },
  heading: {
    marginBottom: solarTheme.space.lg,
  },
  title: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 20,
  },
  subtitle: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 13,
    marginTop: solarTheme.space.xs,
  },
  groupTitle: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 15,
    marginBottom: solarTheme.space.sm,
  },
  grid: {
    gap: solarTheme.space.sm,
  },
  gridWide: {
    flexDirection: 'row',
  },
  option: {
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.medium,
    borderWidth: 1,
    flex: 1,
    padding: solarTheme.space.md,
  },
  optionWide: {
    minWidth: 0,
  },
  capacity: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitBold',
    fontSize: 20,
  },
  unitLabel: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    marginTop: 1,
  },
  measure: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: solarTheme.space.xs,
    marginTop: solarTheme.space.md,
  },
  count: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitBold',
    fontSize: 27,
  },
  measureUnit: {
    color: solarTheme.color.text,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
  },
  detail: {
    color: solarTheme.color.text,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.xs,
  },
  fit: {
    alignSelf: 'flex-start',
    borderRadius: solarTheme.radius.small,
    fontFamily: 'OutfitMedium',
    fontSize: 11,
    marginTop: solarTheme.space.md,
    overflow: 'hidden',
    paddingHorizontal: solarTheme.space.sm,
    paddingVertical: solarTheme.space.xs,
  },
  fitYes: {
    backgroundColor: solarTheme.color.greenPale,
    color: solarTheme.color.green,
  },
  fitNeutral: {
    backgroundColor: solarTheme.color.surface,
    color: solarTheme.color.muted,
  },
  batteryHeading: {
    marginTop: solarTheme.space.xl,
  },
  note: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.lg,
  },
});
