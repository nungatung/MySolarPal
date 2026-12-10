import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowRight, MapPin, Sun } from 'lucide-react-native';
import DesignProgress from '@/components/solar/DesignProgress';
import Header from '@/components/ui/Header';
import { solarTheme } from '@/constants/SolarTheme';
import { useSolarFonts } from '@/hooks/useSolarFonts';

type FormFieldProps = {
  label: string;
  unit: string;
  value: string;
  placeholder: string;
  keyboardType: 'numeric' | 'decimal-pad';
  accessibilityHint: string;
  onChangeText: (value: string) => void;
};

function FormField({
  label,
  unit,
  value,
  placeholder,
  keyboardType,
  accessibilityHint,
  onChangeText,
}: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputFrame}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          keyboardType={keyboardType}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={solarTheme.color.muted}
          returnKeyType="done"
          selectionColor={solarTheme.color.green}
          style={styles.input}
          value={value}
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

export default function Step1() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useSolarFonts();
  const [monthlyUsage, setMonthlyUsage] = useState('');
  const [autonomyDays, setAutonomyDays] = useState('1');
  const [roofSpace, setRoofSpace] = useState('');
  const [electricityRate, setElectricityRate] = useState('');
  const [selfConsumptionPercent, setSelfConsumptionPercent] = useState('');
  const [formError, setFormError] = useState('');

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Preparing your design...</Text>
      </View>
    );
  }

  const city = Array.isArray(params.city) ? params.city[0] : params.city;
  const region = Array.isArray(params.region) ? params.region[0] : params.region;
  const locationName = [city, region].filter(Boolean).join(', ') || 'New Zealand';
  const sunlightParam = Array.isArray(params.sunlight_hours)
    ? params.sunlight_hours[0]
    : params.sunlight_hours;
  const sunlightHours = Number(sunlightParam) || 4;

  const handleContinue = () => {
    const usage = Number(monthlyUsage);
    if (!Number.isFinite(usage) || usage <= 0) {
      setFormError('Enter your monthly electricity use in kWh.');
      return;
    }

    const days = Number(autonomyDays);
    if (!Number.isInteger(days) || days < 1) {
      setFormError('Enter at least 1 full day of battery autonomy.');
      return;
    }

    const usableRoofSpace = roofSpace.trim() ? Number(roofSpace) : undefined;
    if (usableRoofSpace !== undefined && (!Number.isFinite(usableRoofSpace) || usableRoofSpace <= 0)) {
      setFormError('Enter a positive usable roof area, or leave the field blank.');
      return;
    }

    const rate = electricityRate.trim() ? Number(electricityRate) : undefined;
    const selfConsumption = selfConsumptionPercent.trim()
      ? Number(selfConsumptionPercent)
      : undefined;
    if ((rate === undefined) !== (selfConsumption === undefined)) {
      setFormError('Enter both the electricity rate and solar self-use share, or leave both blank.');
      return;
    }
    if (rate !== undefined && (!Number.isFinite(rate) || rate <= 0)) {
      setFormError('Enter an electricity rate greater than zero.');
      return;
    }
    if (
      selfConsumption !== undefined
      && (!Number.isFinite(selfConsumption) || selfConsumption < 0 || selfConsumption > 100)
    ) {
      setFormError('Enter a solar self-use share between 0 and 100%.');
      return;
    }

    setFormError('');
    const dailyKwh = usage / 30;
    const systemSizeKw = dailyKwh / (sunlightHours * 0.8);

    router.push({
      pathname: '/design/step2',
      params: {
        ...params,
        monthly_usage: usage.toString(),
        daily_usage: dailyKwh.toFixed(2),
        system_size_kw: systemSizeKw.toFixed(2),
        back_up_days: days.toString(),
        roof_space_m2: usableRoofSpace?.toString() || '',
        electricity_rate_nzd_kwh: rate?.toString() || '',
        self_consumption_percent: selfConsumption?.toString() || '',
      },
    });
  };

  const wide = width >= 900;
  const pairedFields = width >= 620;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled">
      <Header />
      <View style={[styles.shell, wide && styles.shellWide]}>
        <DesignProgress step={2} />

        <View style={[styles.intro, wide && styles.introWide]}>
          <View style={styles.introCopy}>
            <Text style={styles.eyebrow}>Energy profile</Text>
            <Text style={styles.title}>Start with the power you use.</Text>
            <Text style={styles.subtitle}>
              Your bill and backup needs shape the system. Add roof space if you know it.
            </Text>
          </View>
          <View style={styles.locationTag}>
            <MapPin size={16} color={solarTheme.color.green} />
            <Text style={styles.locationText} numberOfLines={1}>{locationName}</Text>
          </View>
        </View>

        <View style={[styles.content, wide && styles.contentWide]}>
          <View style={[styles.formPanel, wide && styles.formPanelWide]}>
            <Text style={styles.sectionTitle}>Usage and backup</Text>
            <Text style={styles.sectionCopy}>
              Use a typical month from your latest electricity bill.
            </Text>

            <View style={[styles.fieldRow, pairedFields && styles.fieldRowWide]}>
              <View style={[styles.fieldColumn, pairedFields && styles.usageColumn]}>
                <FormField
                  accessibilityHint="Find total kilowatt-hours used on your latest bill."
                  keyboardType="numeric"
                  label="Monthly electricity use"
                  onChangeText={value => {
                    setMonthlyUsage(value);
                    setFormError('');
                  }}
                  placeholder="800"
                  unit="kWh"
                  value={monthlyUsage}
                />
              </View>
              <View style={[styles.fieldColumn, pairedFields && styles.autonomyColumn]}>
                <FormField
                  accessibilityHint="Enter the number of full days the battery should cover."
                  keyboardType="numeric"
                  label="Days of autonomy"
                  onChangeText={value => {
                    setAutonomyDays(value);
                    setFormError('');
                  }}
                  placeholder="1"
                  unit="days"
                  value={autonomyDays}
                />
              </View>
            </View>

            <View style={styles.roofField}>
              <FormField
                accessibilityHint="Optional clear roof area available for solar panels."
                keyboardType="decimal-pad"
                label="Usable roof area · optional"
                onChangeText={value => {
                  setRoofSpace(value);
                  setFormError('');
                }}
                placeholder="25"
                unit="m²"
                value={roofSpace}
              />
              <Text style={styles.fieldHint}>
                Estimate the clear, unshaded area—not the whole roof.
              </Text>
            </View>

            <View style={styles.savingsFields}>
              <Text style={styles.savingsTitle}>Optional bill savings</Text>
              <Text style={styles.fieldHint}>
                Add your electricity rate and the share of solar you expect to use at home.
              </Text>
              <View style={[styles.fieldRow, pairedFields && styles.fieldRowWide]}>
                <View style={styles.fieldColumn}>
                  <FormField
                    accessibilityHint="Enter the energy price in New Zealand dollars per kilowatt-hour."
                    keyboardType="decimal-pad"
                    label="Electricity rate"
                    onChangeText={value => {
                      setElectricityRate(value);
                      setFormError('');
                    }}
                    placeholder="0.30"
                    unit="NZD / kWh"
                    value={electricityRate}
                  />
                </View>
                <View style={styles.fieldColumn}>
                  <FormField
                    accessibilityHint="Enter the percentage of solar generation you expect to use in your home."
                    keyboardType="decimal-pad"
                    label="Solar used at home"
                    onChangeText={value => {
                      setSelfConsumptionPercent(value);
                      setFormError('');
                    }}
                    placeholder="60"
                    unit="%"
                    value={selfConsumptionPercent}
                  />
                </View>
              </View>
              <Text style={styles.fieldHint}>
                Leave both blank to skip. Export credits and fixed charges are not included.
              </Text>
            </View>

            {formError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {formError}
              </Text>
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              onPress={handleContinue}
              style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Review my system</Text>
              <ArrowRight size={18} color={solarTheme.color.surface} />
            </TouchableOpacity>
            <Text style={styles.formFootnote}>
              Estimates use monthly use ÷ 30 and a standard system-loss allowance.
            </Text>
          </View>

          <View style={[styles.sunPanel, wide && styles.sunPanelWide]}>
            <View style={styles.sunPanelTop}>
              <View style={styles.sunIcon}>
                <Sun size={20} color={solarTheme.color.gold} />
              </View>
              <Text style={styles.sunPanelLabel}>Solar at your location</Text>
            </View>
            <Text style={styles.sunHours}>{sunlightHours.toFixed(1)}</Text>
            <Text style={styles.sunUnit}>peak-sun hours per day</Text>
            <View style={styles.sunDivider} />
            <Text style={styles.sunLocation}>{locationName}</Text>
            <Text style={styles.sunNote}>
              This location estimate is used to size your solar array.
            </Text>
            <View style={styles.sunAccent} />
          </View>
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
  },
  shell: {
    alignSelf: 'center',
    maxWidth: 1120,
    paddingHorizontal: solarTheme.space.md,
    paddingTop: solarTheme.space.xl,
    paddingBottom: solarTheme.space.xxl,
    width: '100%',
  },
  shellWide: {
    paddingHorizontal: solarTheme.space.xl,
  },
  intro: {
    gap: solarTheme.space.md,
    marginBottom: solarTheme.space.xl,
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
    fontSize: 36,
    lineHeight: 42,
    maxWidth: 580,
  },
  subtitle: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 16,
    lineHeight: 24,
    marginTop: solarTheme.space.sm,
    maxWidth: 560,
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
  content: {
    gap: solarTheme.space.md,
  },
  contentWide: {
    alignItems: 'stretch',
    flexDirection: 'row',
    gap: solarTheme.space.lg,
  },
  formPanel: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    flex: 1,
    padding: solarTheme.space.lg,
  },
  formPanelWide: {
    flex: 1.6,
    padding: solarTheme.space.xl,
  },
  sectionTitle: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 21,
  },
  sectionCopy: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: solarTheme.space.lg,
    marginTop: solarTheme.space.xs,
  },
  fieldRow: {
    gap: solarTheme.space.md,
  },
  fieldRowWide: {
    flexDirection: 'row',
  },
  fieldColumn: {
    flex: 1,
  },
  usageColumn: {
    flex: 1.35,
  },
  autonomyColumn: {
    flex: 0.85,
  },
  field: {
    marginBottom: solarTheme.space.md,
  },
  fieldLabel: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitMedium',
    fontSize: 14,
    marginBottom: solarTheme.space.sm,
  },
  inputFrame: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.small,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 54,
    paddingHorizontal: solarTheme.space.md,
  },
  input: {
    color: solarTheme.color.ink,
    flex: 1,
    fontFamily: 'OutfitSemiBold',
    fontSize: 19,
    minWidth: 0,
    paddingVertical: solarTheme.space.sm,
  },
  unit: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
    marginLeft: solarTheme.space.sm,
  },
  roofField: {
    maxWidth: 440,
  },
  savingsFields: {
    borderTopColor: solarTheme.color.line,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: solarTheme.space.sm,
    paddingTop: solarTheme.space.md,
  },
  savingsTitle: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitSemiBold',
    fontSize: 16,
    marginBottom: solarTheme.space.xs,
  },
  fieldHint: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: -solarTheme.space.sm,
  },
  error: {
    color: solarTheme.color.error,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
    marginBottom: solarTheme.space.md,
  },
  primaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: solarTheme.color.green,
    borderRadius: solarTheme.radius.small,
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    justifyContent: 'center',
    marginTop: solarTheme.space.md,
    minHeight: 50,
    paddingHorizontal: solarTheme.space.lg,
  },
  primaryButtonText: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitSemiBold',
    fontSize: 15,
  },
  formFootnote: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.md,
  },
  sunPanel: {
    backgroundColor: solarTheme.color.forest,
    borderRadius: solarTheme.radius.large,
    minHeight: 240,
    overflow: 'hidden',
    padding: solarTheme.space.lg,
    position: 'relative',
  },
  sunPanelWide: {
    flex: 0.85,
    justifyContent: 'center',
    padding: solarTheme.space.xl,
  },
  sunPanelTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
  },
  sunIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: solarTheme.radius.small,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  sunPanelLabel: {
    color: '#E7F0E9',
    fontFamily: 'OutfitMedium',
    fontSize: 14,
  },
  sunHours: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitBold',
    fontSize: 62,
    lineHeight: 70,
    marginTop: solarTheme.space.lg,
  },
  sunUnit: {
    color: '#D5E4D9',
    fontFamily: 'Outfit',
    fontSize: 14,
  },
  sunDivider: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    height: 1,
    marginVertical: solarTheme.space.lg,
  },
  sunLocation: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitSemiBold',
    fontSize: 16,
  },
  sunNote: {
    color: '#D5E4D9',
    fontFamily: 'Outfit',
    fontSize: 13,
    lineHeight: 19,
    marginTop: solarTheme.space.xs,
    maxWidth: 280,
  },
  sunAccent: {
    backgroundColor: solarTheme.color.gold,
    bottom: 0,
    height: 4,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  loading: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
  },
});
