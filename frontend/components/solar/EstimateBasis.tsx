import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { solarTheme } from '@/constants/SolarTheme';

type Props = {
  monthlyUsageKwh: number;
  dailyUsageKwh: number;
  autonomyDays: number;
  sunlightHours: number;
  solarPeriod?: string;
  solarSource?: string;
  roofSpaceM2?: number;
  emissionFactor: number;
  emissionFactorYear: number;
  emissionFactorSource: string;
  electricityRateNzdKwh?: number;
  selfConsumptionPercent?: number;
};

function Fact({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
      <Text style={styles.factDetail}>{detail}</Text>
    </View>
  );
}

export default function EstimateBasis({
  monthlyUsageKwh,
  dailyUsageKwh,
  autonomyDays,
  sunlightHours,
  solarPeriod,
  solarSource,
  roofSpaceM2,
  emissionFactor,
  emissionFactorYear,
  emissionFactorSource,
  electricityRateNzdKwh,
  selfConsumptionPercent,
}: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>What this estimate uses</Text>
      <Text style={styles.intro}>
        Your bill is converted to an average daily load, then matched to local solar history.
      </Text>

      <View style={styles.facts}>
        <Fact
          label="Energy demand"
          value={`${monthlyUsageKwh.toFixed(0)} kWh / month`}
          detail={`${dailyUsageKwh.toFixed(2)} kWh per day · monthly use ÷ 30`}
        />
        <Fact
          label="Solar resource"
          value={`${sunlightHours.toFixed(2)} peak-sun hours / day`}
          detail={[solarSource, solarPeriod].filter(Boolean).join(' · ') || 'Location-based estimate'}
        />
        <Fact
          label="Battery reserve"
          value={`${autonomyDays} ${autonomyDays === 1 ? 'day' : 'days'} autonomy`}
          detail="80% depth of discharge · 90% battery efficiency"
        />
        <Fact
          label="Grid emissions"
          value={`${emissionFactor.toFixed(5)} kg CO₂e / kWh`}
          detail={`New Zealand ${emissionFactorYear} · ${emissionFactorSource}`}
        />
        {electricityRateNzdKwh !== undefined && selfConsumptionPercent !== undefined ? (
          <Fact
            label="Savings inputs"
            value={`${selfConsumptionPercent}% solar self-use`}
            detail={`Your rate: NZD $${electricityRateNzdKwh.toFixed(2)} / kWh`}
          />
        ) : null}
      </View>

      <View style={styles.formula}>
        <Text style={styles.formulaTitle}>Sizing assumptions</Text>
        <Text style={styles.formulaText}>
          Solar array = daily use ÷ (sun hours × 0.8 system efficiency)
        </Text>
        <Text style={styles.formulaText}>
          Battery = daily use × autonomy ÷ (0.8 discharge × 0.9 efficiency)
        </Text>
        {electricityRateNzdKwh !== undefined && selfConsumptionPercent !== undefined ? (
          <Text style={styles.formulaText}>
            Savings = min(solar output × self-use, annual use) × your rate; exports and fixed charges are excluded.
          </Text>
        ) : null}
        {roofSpaceM2 !== undefined ? (
          <Text style={styles.formulaText}>
            Panel fit checked against {roofSpaceM2.toFixed(1)} m² of usable roof area.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: solarTheme.color.greenPale,
    borderRadius: solarTheme.radius.large,
    padding: solarTheme.space.lg,
  },
  title: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 19,
  },
  intro: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 13,
    lineHeight: 19,
    marginTop: solarTheme.space.xs,
  },
  facts: {
    marginTop: solarTheme.space.md,
  },
  fact: {
    borderTopColor: 'rgba(24,55,46,0.12)',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: solarTheme.space.sm,
  },
  factLabel: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 12,
  },
  factValue: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 14,
    marginTop: 2,
  },
  factDetail: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  formula: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: solarTheme.radius.medium,
    marginTop: solarTheme.space.sm,
    padding: solarTheme.space.md,
  },
  formulaTitle: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 13,
    marginBottom: solarTheme.space.xs,
  },
  formulaText: {
    color: solarTheme.color.text,
    fontFamily: 'Outfit',
    fontSize: 11,
    lineHeight: 17,
    marginTop: solarTheme.space.xs,
  },
});
