import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Leaf, Sun } from 'lucide-react-native';
import ComponentComparison from '@/components/solar/ComponentComparison';
import DesignProgress from '@/components/solar/DesignProgress';
import EstimateBasis from '@/components/solar/EstimateBasis';
import MonthlyProductionChart, {
  type MonthlyProductionData,
} from '@/components/solar/MonthlyProductionChart';
import Header from '@/components/ui/Header';
import { solarTheme } from '@/constants/SolarTheme';
import { useSolarFonts } from '@/hooks/useSolarFonts';
import { estimateAnnualBillSavings } from '@/utils/billSavings';

type SolarDesignResult = {
  pv_system_size: number;
  battery_size: number;
  annual_energy_production: number;
  yearly_co2_reduction: number;
  lifetime_co2_reduction: number;
  emission_factor_kg_co2e_per_kwh: number;
  emission_factor_year: number;
  emission_factor_source: string;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function Step2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useSolarFonts();
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';
  const [result, setResult] = useState<SolarDesignResult | null>(null);
  const [resultLoading, setResultLoading] = useState(true);
  const [resultError, setResultError] = useState('');
  const [monthlyData, setMonthlyData] = useState<MonthlyProductionData | null>(null);
  const [monthlyLoading, setMonthlyLoading] = useState(true);
  const [monthlyError, setMonthlyError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setResultLoading(true);
    setResultError('');
    const payload = {
      panel_wattage: 400,
      sunlight_hours: Number(params.sunlight_hours),
      inverter_type: 'hybrid',
      battery_capacity: 0,
      pv_system_size: Number(params.system_size_kw),
      daily_load: Number(params.daily_usage),
      derate_factor: 0.8,
      back_up_days: Number(params.back_up_days) || 1,
      country: 'New Zealand',
      depth_of_discharge: 0.8,
      efficiency: 0.9,
    };

    axios.post<{ result: SolarDesignResult }>(
      `${apiUrl}/utils/calculate_solar_design`,
      payload,
    )
      .then(response => {
        if (active) setResult(response.data.result);
      })
      .catch(error => {
        if (active) {
          setResultError(
            error.response?.data?.detail || 'We could not calculate your system. Check the backend and try again.',
          );
        }
      })
      .finally(() => {
        if (active) setResultLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    apiUrl,
    params.back_up_days,
    params.daily_usage,
    params.sunlight_hours,
    params.system_size_kw,
  ]);

  useEffect(() => {
    let active = true;
    setMonthlyLoading(true);
    setMonthlyError(null);
    setMonthlyData(null);

    axios.post<MonthlyProductionData>(`${apiUrl}/api/solar/monthly-production`, {
      latitude: Number(params.latitude),
      longitude: Number(params.longitude),
      system_size_kw: Number(params.system_size_kw),
      derate_factor: 0.8,
    })
      .then(response => {
        if (active) setMonthlyData(response.data);
      })
      .catch(error => {
        if (active) {
          setMonthlyError(
            error.response?.data?.detail || 'Monthly production estimates are unavailable.',
          );
        }
      })
      .finally(() => {
        if (active) setMonthlyLoading(false);
      });

    return () => {
      active = false;
    };
  }, [apiUrl, params.latitude, params.longitude, params.system_size_kw]);

  if (fontError) throw fontError;

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingPage}>
        <Text style={styles.mutedText}>Preparing your results...</Text>
      </View>
    );
  }

  const city = firstParam(params.city);
  const region = firstParam(params.region);
  const locationName = [city, region].filter(Boolean).join(', ') || 'New Zealand';
  const monthlyUsageKwh = Number(params.monthly_usage) || 0;
  const dailyUsageKwh = Number(params.daily_usage) || monthlyUsageKwh / 30;
  const autonomyDays = Number(params.back_up_days) || 1;
  const sunlightHours = Number(params.sunlight_hours) || 4;
  const rateParam = firstParam(params.electricity_rate_nzd_kwh);
  const selfConsumptionParam = firstParam(params.self_consumption_percent);
  const electricityRateNzdKwh = rateParam ? Number(rateParam) : undefined;
  const selfConsumptionPercent = selfConsumptionParam
    ? Number(selfConsumptionParam)
    : undefined;
  const roofParam = firstParam(params.roof_space_m2);
  const roofSpaceM2 = roofParam && Number.isFinite(Number(roofParam))
    ? Number(roofParam)
    : undefined;
  const billSavingsInputs = typeof electricityRateNzdKwh === 'number'
    && Number.isFinite(electricityRateNzdKwh)
    && electricityRateNzdKwh > 0
    && typeof selfConsumptionPercent === 'number'
    && Number.isFinite(selfConsumptionPercent)
    && selfConsumptionPercent >= 0
    && selfConsumptionPercent <= 100
    ? { rate: electricityRateNzdKwh, selfUsePercent: selfConsumptionPercent }
    : null;
  const wide = width >= 980;

  if (resultLoading) {
    return (
      <View style={styles.page}>
        <Header />
        <View style={styles.shell}>
          <DesignProgress step={3} />
          <View style={styles.skeletonHero} />
          <View style={styles.skeletonLine} />
          <View style={styles.skeletonBlock} />
          <Text accessibilityRole="progressbar" style={styles.loadingLabel}>
            Calculating your solar plan...
          </Text>
        </View>
      </View>
    );
  }

  if (resultError || !result) {
    return (
      <ScrollView style={styles.page} contentContainerStyle={styles.scrollContent}>
        <Header />
        <View style={styles.shell}>
          <DesignProgress step={3} />
          <View style={styles.errorPanel}>
            <Text style={styles.title}>We couldn’t finish the estimate.</Text>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {resultError || 'The calculation returned no result.'}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.back()}
              style={styles.backButton}>
              <ArrowLeft size={17} color={solarTheme.color.green} />
              <Text style={styles.backText}>Edit energy details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  const annualBillSavings = billSavingsInputs
    ? estimateAnnualBillSavings(
      result.annual_energy_production,
      monthlyUsageKwh * 12,
      billSavingsInputs.rate,
      billSavingsInputs.selfUsePercent,
    )
    : null;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.scrollContent}>
      <Header />
      <View style={styles.shell}>
        <DesignProgress step={3} />

        <View style={[styles.intro, wide && styles.introWide]}>
          <View style={styles.introCopy}>
            <Text style={styles.eyebrow}>Your solar design</Text>
            <Text style={styles.title}>A system shaped around your home.</Text>
          </View>
          <View style={styles.locationTag}>
            <Sun size={15} color={solarTheme.color.green} />
            <Text style={styles.locationText} numberOfLines={1}>{locationName}</Text>
          </View>
        </View>

        <View style={[styles.hero, wide && styles.heroWide]}>
          <View style={styles.heroMain}>
            <Text style={styles.heroLabel}>Recommended solar array</Text>
            <View style={styles.heroCapacity}>
              <Text style={styles.heroNumber}>{result.pv_system_size.toFixed(2)}</Text>
              <Text style={styles.heroUnit}>kW</Text>
            </View>
            <Text style={styles.heroNote}>
              Sized for {dailyUsageKwh.toFixed(2)} kWh of average daily use
            </Text>
          </View>
          <View style={[styles.heroMetrics, wide && styles.heroMetricsWide]}>
            <View style={styles.heroMetric}>
              <Text style={styles.metricLabel}>Battery capacity</Text>
              <Text style={styles.metricValue}>{result.battery_size.toFixed(1)} kWh</Text>
              <Text style={styles.metricNote}>
                {autonomyDays} {autonomyDays === 1 ? 'day' : 'days'} autonomy
              </Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.heroMetric}>
              <Text style={styles.metricLabel}>Annual CO₂e avoided</Text>
              <View style={styles.impactValue}>
                <Leaf size={17} color={solarTheme.color.gold} />
                <Text style={styles.metricValue}>
                  {Math.round(result.yearly_co2_reduction)} kg
                </Text>
              </View>
              <Text style={styles.metricNote}>Using the NZ grid factor</Text>
            </View>
          </View>
        </View>

        <View style={[styles.content, wide && styles.contentWide]}>
          <View style={[styles.mainColumn, wide && styles.mainColumnWide]}>
            <MonthlyProductionChart
              data={monthlyData}
              error={monthlyError}
              loading={monthlyLoading}
            />
            <ComponentComparison
              batteryCapacityKwh={result.battery_size}
              roofSpaceM2={roofSpaceM2}
              systemSizeKw={result.pv_system_size}
              wide={width >= 720}
            />
          </View>
          <View style={[styles.sideColumn, wide && styles.sideColumnWide]}>
            <EstimateBasis
              autonomyDays={autonomyDays}
              dailyUsageKwh={dailyUsageKwh}
              emissionFactor={result.emission_factor_kg_co2e_per_kwh}
              emissionFactorSource={result.emission_factor_source}
              emissionFactorYear={result.emission_factor_year}
              electricityRateNzdKwh={billSavingsInputs?.rate}
              monthlyUsageKwh={monthlyUsageKwh}
              roofSpaceM2={roofSpaceM2}
              selfConsumptionPercent={billSavingsInputs?.selfUsePercent}
              solarPeriod={monthlyData
                ? `${monthlyData.period_start} to ${monthlyData.period_end}`
                : undefined}
              solarSource={monthlyData?.source}
              sunlightHours={sunlightHours}
            />
            <View style={styles.annualSummary}>
              <Text style={styles.annualLabel}>Estimated annual generation</Text>
              <Text style={styles.annualValue}>
                {Math.round(result.annual_energy_production).toLocaleString()} kWh
              </Text>
              <Text style={styles.annualNote}>
                Lifetime estimate: {Math.round(result.lifetime_co2_reduction).toLocaleString()} kg CO₂e over 25 years.
              </Text>
            </View>
            <View style={[styles.annualSummary, styles.savingsSummary]}>
              <Text style={styles.annualLabel}>Potential annual bill savings</Text>
              {annualBillSavings === null ? (
                <Text style={styles.annualNote}>
                  Add an electricity rate and solar self-use share on the previous step to estimate savings.
                </Text>
              ) : (
                <>
                  <Text style={styles.annualValue}>
                    {annualBillSavings.toLocaleString('en-NZ', {
                      style: 'currency',
                      currency: 'NZD',
                      maximumFractionDigits: 0,
                    })}
                  </Text>
                  <Text style={styles.annualNote}>
                    Based on {billSavingsInputs?.selfUsePercent}% self-use at ${billSavingsInputs?.rate.toFixed(2)}/kWh. Export credits and fixed charges are excluded.
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            Portfolio estimate only—not an engineering design or a quote. Actual output depends on roof direction, shading, equipment, and installation.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.editButton}>
            <ArrowLeft size={16} color={solarTheme.color.green} />
            <Text style={styles.backText}>Edit inputs</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: solarTheme.color.background,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: solarTheme.space.xxl,
  },
  shell: {
    alignSelf: 'center',
    maxWidth: 1120,
    paddingHorizontal: solarTheme.space.md,
    paddingTop: solarTheme.space.xl,
    width: '100%',
  },
  intro: {
    gap: solarTheme.space.md,
    marginBottom: solarTheme.space.lg,
  },
  introWide: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  introCopy: {
    flex: 1,
    maxWidth: 650,
  },
  eyebrow: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitSemiBold',
    fontSize: 14,
    marginBottom: solarTheme.space.sm,
  },
  title: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitBold',
    fontSize: 34,
    lineHeight: 40,
    maxWidth: 650,
  },
  locationTag: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    maxWidth: 300,
    paddingHorizontal: solarTheme.space.md,
    paddingVertical: solarTheme.space.sm,
  },
  locationText: {
    color: solarTheme.color.ink,
    flexShrink: 1,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
  },
  hero: {
    backgroundColor: solarTheme.color.forest,
    borderRadius: solarTheme.radius.large,
    gap: solarTheme.space.xl,
    marginBottom: solarTheme.space.lg,
    overflow: 'hidden',
    padding: solarTheme.space.lg,
  },
  heroWide: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: solarTheme.space.xl,
  },
  heroMain: {
    flex: 1,
  },
  heroLabel: {
    color: '#D5E4D9',
    fontFamily: 'OutfitMedium',
    fontSize: 14,
  },
  heroCapacity: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    marginTop: solarTheme.space.sm,
  },
  heroNumber: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitBold',
    fontSize: 58,
    lineHeight: 64,
  },
  heroUnit: {
    color: solarTheme.color.gold,
    fontFamily: 'OutfitSemiBold',
    fontSize: 23,
  },
  heroNote: {
    color: '#D5E4D9',
    fontFamily: 'Outfit',
    fontSize: 14,
    marginTop: solarTheme.space.sm,
  },
  heroMetrics: {
    borderTopColor: 'rgba(255,255,255,0.2)',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: solarTheme.space.md,
    paddingTop: solarTheme.space.md,
  },
  heroMetricsWide: {
    borderLeftColor: 'rgba(255,255,255,0.2)',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderTopWidth: 0,
    maxWidth: 470,
    paddingLeft: solarTheme.space.xl,
    paddingTop: 0,
    width: '48%',
  },
  heroMetric: {
    flex: 1,
    justifyContent: 'center',
  },
  metricDivider: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: StyleSheet.hairlineWidth,
  },
  metricLabel: {
    color: '#D5E4D9',
    fontFamily: 'Outfit',
    fontSize: 12,
  },
  metricValue: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitSemiBold',
    fontSize: 20,
    marginTop: solarTheme.space.xs,
  },
  metricNote: {
    color: '#D5E4D9',
    fontFamily: 'Outfit',
    fontSize: 11,
    lineHeight: 16,
    marginTop: solarTheme.space.xs,
  },
  impactValue: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.xs,
  },
  content: {
    gap: solarTheme.space.md,
  },
  contentWide: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: solarTheme.space.lg,
  },
  mainColumn: {
    gap: solarTheme.space.md,
  },
  mainColumnWide: {
    flex: 1.55,
  },
  sideColumn: {
    gap: solarTheme.space.md,
  },
  sideColumnWide: {
    flex: 0.9,
  },
  annualSummary: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    padding: solarTheme.space.lg,
  },
  savingsSummary: {
    backgroundColor: solarTheme.color.greenPale,
    borderColor: solarTheme.color.greenPale,
  },
  annualLabel: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
  },
  annualValue: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitBold',
    fontSize: 27,
    marginTop: solarTheme.space.xs,
  },
  annualNote: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.sm,
  },
  disclaimer: {
    alignItems: 'center',
    borderTopColor: solarTheme.color.line,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: solarTheme.space.lg,
    paddingTop: solarTheme.space.md,
  },
  disclaimerText: {
    color: solarTheme.color.muted,
    flex: 1,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginRight: solarTheme.space.md,
  },
  editButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.xs,
    minHeight: 44,
    paddingHorizontal: solarTheme.space.sm,
  },
  backText: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitSemiBold',
    fontSize: 13,
  },
  loadingPage: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.background,
    flex: 1,
    justifyContent: 'center',
  },
  skeletonHero: {
    backgroundColor: solarTheme.color.greenPale,
    borderRadius: solarTheme.radius.large,
    height: 190,
    marginBottom: solarTheme.space.lg,
  },
  skeletonLine: {
    backgroundColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.small,
    height: 24,
    marginBottom: solarTheme.space.md,
    width: '48%',
  },
  skeletonBlock: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    height: 320,
  },
  loadingLabel: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 13,
    marginTop: solarTheme.space.md,
  },
  errorPanel: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    padding: solarTheme.space.xl,
  },
  errorText: {
    color: solarTheme.color.error,
    fontFamily: 'Outfit',
    fontSize: 14,
    lineHeight: 22,
    marginTop: solarTheme.space.md,
  },
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    marginTop: solarTheme.space.lg,
    minHeight: 44,
  },
  mutedText: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
  },
});
