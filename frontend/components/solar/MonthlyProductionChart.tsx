import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { solarTheme } from '@/constants/SolarTheme';

export type MonthlyProduction = {
  month: string;
  production_kwh: number;
};

export type MonthlyProductionData = {
  source: string;
  period_start: string;
  period_end: string;
  months: MonthlyProduction[];
};

type Props = {
  data: MonthlyProductionData | null;
  loading: boolean;
  error: string | null;
};

export default function MonthlyProductionChart({ data, loading, error }: Props) {
  const maxProduction = Math.max(
    ...(data?.months.map(month => month.production_kwh) ?? []),
    1,
  );

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>Generation through the year</Text>
          <Text style={styles.subtitle}>Estimated solar output, month by month</Text>
        </View>
        <Text style={styles.unit}>kWh</Text>
      </View>

      {loading ? (
        <View accessibilityRole="progressbar" style={styles.loading}>
          <ActivityIndicator size="small" color={solarTheme.color.green} />
          <Text style={styles.message}>Loading local irradiance history...</Text>
        </View>
      ) : error ? (
        <Text accessibilityRole="alert" style={styles.message}>{error}</Text>
      ) : data ? (
        <>
          <ScrollView
            accessibilityLabel="Estimated solar generation by month"
            horizontal
            showsHorizontalScrollIndicator>
            <View style={styles.chart}>
              {data.months.map(month => {
                const height = Math.max(
                  4,
                  (month.production_kwh / maxProduction) * 124,
                );
                return (
                  <View
                    key={month.month}
                    accessible
                    accessibilityLabel={`${month.month}: ${Math.round(month.production_kwh)} kilowatt-hours`}
                    style={styles.barGroup}>
                    <View style={styles.barArea}>
                      <Text style={styles.value}>{Math.round(month.production_kwh)}</Text>
                      <View style={[styles.bar, { height }]} />
                    </View>
                    <Text style={styles.month}>{month.month}</Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
          <Text style={styles.source}>
            {data.source} · {data.period_start} to {data.period_end}
          </Text>
        </>
      ) : (
        <Text style={styles.message}>No monthly irradiance data is available for this location.</Text>
      )}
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
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  unit: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitSemiBold',
    fontSize: 13,
  },
  loading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    minHeight: 92,
  },
  message: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 13,
    lineHeight: 20,
    paddingVertical: solarTheme.space.md,
  },
  chart: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    paddingBottom: solarTheme.space.xs,
  },
  barGroup: {
    alignItems: 'center',
    marginRight: solarTheme.space.sm,
    width: 40,
  },
  barArea: {
    alignItems: 'center',
    height: 150,
    justifyContent: 'flex-end',
  },
  value: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 10,
    marginBottom: solarTheme.space.xs,
  },
  bar: {
    backgroundColor: solarTheme.color.green,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: 18,
  },
  month: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 11,
    marginTop: solarTheme.space.sm,
  },
  source: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 11,
    lineHeight: 17,
    marginTop: solarTheme.space.md,
  },
});
