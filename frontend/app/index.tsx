import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sun,
} from 'lucide-react-native';
import AdditionalInformation from '@/components/ui/AdditionalInformation';
import Footer from '@/components/ui/Footer';
import Header from '@/components/ui/Header';
import { solarTheme } from '@/constants/SolarTheme';
import { useSolarFonts } from '@/hooks/useSolarFonts';

const steps = ['Location', 'Energy use', 'Results'];

type LocationData = {
  display_name: string;
  country: string;
  state?: string;
  region?: string;
  sunlight_hours: number;
  lat: number;
  lon: number;
  city: string;
};

type AddressSuggestion = {
  id: string;
  place_name: string;
};

export default function App() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useSolarFonts();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState(false);

  useEffect(() => {
    const query = address.trim();
    setSuggestions([]);
    setSuggestionsError(null);
    setSuggestionsLoading(false);

    if (selectedAddress || query.length < 3) return;

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setSuggestionsLoading(true);
      try {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';
        const response = await fetch(`${apiUrl}/api/geocode/suggestions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Address suggestions are unavailable.');
        }
        if (!controller.signal.aborted) {
          setSuggestions(data.suggestions || []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestionsError(
            error instanceof Error
              ? error.message
              : 'Address suggestions are unavailable.',
          );
        }
      } finally {
        if (!controller.signal.aborted) setSuggestionsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [address, selectedAddress]);

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <View style={styles.loadingPage}>
        <Text style={styles.loadingText}>Preparing MySolarPal...</Text>
      </View>
    );
  }

  const handleGeocodeAddress = async () => {
    if (!address.trim()) {
      Alert.alert('Address needed', 'Enter a New Zealand address to continue.');
      return;
    }

    setSuggestions([]);
    setLoading(true);

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${apiUrl}/api/geocode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.trim() }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setLocationData(data);
      } else {
        Alert.alert(
          'Address not found',
          data.detail || data.error || 'Try a complete New Zealand address.',
        );
      }
    } catch (error) {
      Alert.alert(
        'Connection issue',
        'The address service could not be reached. Please try again.',
      );
      console.error('Geocoding error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!locationData) {
      Alert.alert('Verify your address', 'Confirm your location before continuing.');
      return;
    }

    router.push({
      pathname: '/design/step1',
      params: {
        region: locationData.state || locationData.region,
        country: locationData.country,
        sunlight_hours: locationData.sunlight_hours.toString(),
        latitude: locationData.lat.toString(),
        longitude: locationData.lon.toString(),
        city: locationData.city,
      },
    });
  };

  const wide = width >= 900;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled">
      <Header />

      <View style={[styles.shell, wide && styles.shellWide]}>
        <View style={[styles.hero, wide && styles.heroWide]}>
          <View style={[styles.intro, wide && styles.introWide]}>
            <View style={styles.eyebrow}>
              <Sun size={16} color={solarTheme.color.gold} />
              <Text style={styles.eyebrowText}>New Zealand solar planning</Text>
            </View>
            <Text accessibilityRole="header" style={styles.title}>
              Plan a solar system around your address.
            </Text>
            <Text style={styles.subtitle}>
              Start with your New Zealand address. We’ll use local solar history
              to shape a practical estimate around your energy use.
            </Text>

            <View style={styles.benefits}>
              <View style={styles.benefit}>
                <CheckCircle2 size={18} color={solarTheme.color.gold} />
                <Text style={styles.benefitText}>No account needed</Text>
              </View>
              <View style={styles.benefit}>
                <CheckCircle2 size={18} color={solarTheme.color.gold} />
                <Text style={styles.benefitText}>New Zealand locations</Text>
              </View>
            </View>
          </View>

          <View style={[styles.formCard, wide && styles.formCardWide]}>
            <View style={styles.stepper}>
              {steps.map((label, index) => (
                <View key={label} style={styles.step}>
                  <View
                    style={[
                      styles.stepNumber,
                      index === 0 && styles.stepNumberActive,
                    ]}>
                    <Text
                      style={[
                        styles.stepNumberText,
                        index === 0 && styles.stepNumberTextActive,
                      ]}>
                      {index + 1}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.stepLabel,
                      index === 0 && styles.stepLabelActive,
                    ]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>

            <Text accessibilityRole="header" style={styles.cardTitle}>
              Where is your home?
            </Text>
            <Text style={styles.cardCopy}>
              Enter a street address, suburb, postcode, or place in New Zealand.
            </Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Building type</Text>
              <View style={styles.staticField}>
                <Text style={styles.staticFieldText}>Residential home</Text>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Your address</Text>
              <View style={styles.addressFrame}>
                <MapPin size={19} color={solarTheme.color.green} />
                <TextInput
                  accessibilityLabel="New Zealand address"
                  accessibilityHint="Type an address to see suggestions."
                  autoCapitalize="words"
                  onChangeText={value => {
                    setAddress(value);
                    setSelectedAddress(false);
                    setLocationData(null);
                  }}
                  placeholder="123 Main St, Auckland"
                  placeholderTextColor={solarTheme.color.muted}
                  returnKeyType="done"
                  selectionColor={solarTheme.color.green}
                  style={styles.addressInput}
                  value={address}
                />
              </View>
            </View>

            {suggestionsLoading ? (
              <View style={styles.inlineStatus}>
                <ActivityIndicator size="small" color={solarTheme.color.green} />
                <Text style={styles.statusText}>Searching New Zealand addresses...</Text>
              </View>
            ) : null}

            {suggestionsError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {suggestionsError}
              </Text>
            ) : null}

            {suggestions.length > 0 ? (
              <View accessibilityRole="list" style={styles.suggestions}>
                {suggestions.map((suggestion, index) => (
                  <TouchableOpacity
                    accessibilityRole="button"
                    key={suggestion.id}
                    onPress={() => {
                      setAddress(suggestion.place_name);
                      setSelectedAddress(true);
                      setSuggestions([]);
                      setLocationData(null);
                    }}
                    style={[
                      styles.suggestion,
                      index < suggestions.length - 1 && styles.suggestionDivider,
                    ]}>
                    <MapPin size={16} color={solarTheme.color.green} />
                    <Text numberOfLines={2} style={styles.suggestionText}>
                      {suggestion.place_name}
                    </Text>
                  </TouchableOpacity>
                ))}
                <Text style={styles.attribution}>Address suggestions by Mapbox</Text>
              </View>
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              disabled={loading || suggestionsLoading || !address.trim()}
              onPress={handleGeocodeAddress}
              style={[
                styles.primaryButton,
                (loading || suggestionsLoading || !address.trim()) &&
                  styles.buttonDisabled,
              ]}>
              {loading ? (
                <ActivityIndicator color={solarTheme.color.surface} size="small" />
              ) : (
                <MapPin size={18} color={solarTheme.color.surface} />
              )}
              <Text style={styles.primaryButtonText}>
                {loading ? 'Verifying address...' : 'Verify address'}
              </Text>
            </TouchableOpacity>

            {locationData ? (
              <View accessibilityRole="summary" style={styles.locationResult}>
                <View style={styles.locationResultHeading}>
                  <CheckCircle2 size={19} color={solarTheme.color.green} />
                  <Text style={styles.locationResultTitle}>Location verified</Text>
                </View>
                <Text style={styles.locationResultText}>
                  {locationData.city}, {locationData.state || locationData.region}
                </Text>
                <Text style={styles.locationResultText}>
                  {locationData.country} · {locationData.sunlight_hours.toFixed(1)} peak-sun hours/day
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              disabled={!locationData}
              onPress={handleContinue}
              style={[
                styles.continueButton,
                !locationData && styles.continueButtonDisabled,
              ]}>
              <Text
                style={[
                  styles.continueButtonText,
                  !locationData && styles.continueButtonTextDisabled,
                ]}>
                Continue to energy use
              </Text>
              <ArrowRight
                size={18}
                color={
                  locationData
                    ? solarTheme.color.surface
                    : solarTheme.color.muted
                }
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <AdditionalInformation />
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: solarTheme.color.background,
    flex: 1,
  },
  pageContent: {
    flexGrow: 1,
  },
  shell: {
    alignSelf: 'center',
    maxWidth: 1120,
    paddingHorizontal: solarTheme.space.md,
    paddingVertical: solarTheme.space.xl,
    width: '100%',
  },
  shellWide: {
    paddingHorizontal: solarTheme.space.xl,
    paddingVertical: solarTheme.space.xxl,
  },
  hero: {
    gap: solarTheme.space.xl,
  },
  heroWide: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  intro: {
    flex: 1,
    paddingTop: solarTheme.space.lg,
  },
  introWide: {
    maxWidth: 430,
    paddingTop: solarTheme.space.xl,
  },
  eyebrow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
  },
  eyebrowText: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitSemiBold',
    fontSize: 14,
  },
  title: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitBold',
    fontSize: 38,
    lineHeight: 46,
    marginTop: solarTheme.space.md,
  },
  subtitle: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 16,
    lineHeight: 24,
    marginTop: solarTheme.space.md,
  },
  benefits: {
    gap: solarTheme.space.sm,
    marginTop: solarTheme.space.lg,
  },
  benefit: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
  },
  benefitText: {
    color: solarTheme.color.text,
    fontFamily: 'OutfitMedium',
    fontSize: 14,
  },
  formCard: {
    alignSelf: 'stretch',
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.large,
    borderWidth: 1,
    padding: solarTheme.space.lg,
  },
  formCardWide: {
    alignSelf: 'flex-start',
    maxWidth: 620,
    padding: solarTheme.space.xl,
    width: '58%',
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: solarTheme.space.xl,
  },
  step: {
    alignItems: 'center',
    flex: 1,
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderRadius: 999,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  stepNumberActive: {
    backgroundColor: solarTheme.color.green,
    borderColor: solarTheme.color.green,
  },
  stepNumberText: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitSemiBold',
    fontSize: 13,
  },
  stepNumberTextActive: {
    color: solarTheme.color.surface,
  },
  stepLabel: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 12,
    marginTop: solarTheme.space.xs,
  },
  stepLabelActive: {
    color: solarTheme.color.ink,
  },
  cardTitle: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitBold',
    fontSize: 24,
  },
  cardCopy: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 14,
    lineHeight: 21,
    marginTop: solarTheme.space.xs,
  },
  field: {
    marginTop: solarTheme.space.lg,
  },
  fieldLabel: {
    color: solarTheme.color.ink,
    fontFamily: 'OutfitMedium',
    fontSize: 14,
    marginBottom: solarTheme.space.sm,
  },
  staticField: {
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.small,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: solarTheme.space.md,
  },
  staticFieldText: {
    color: solarTheme.color.text,
    fontFamily: 'OutfitMedium',
    fontSize: 15,
  },
  addressFrame: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.small,
    borderWidth: 1,
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    minHeight: 54,
    paddingHorizontal: solarTheme.space.md,
  },
  addressInput: {
    color: solarTheme.color.ink,
    flex: 1,
    fontFamily: 'Outfit',
    fontSize: 15,
    minWidth: 0,
    paddingVertical: solarTheme.space.sm,
  },
  inlineStatus: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    marginTop: solarTheme.space.sm,
  },
  statusText: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
  },
  errorText: {
    color: solarTheme.color.error,
    fontFamily: 'OutfitMedium',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.sm,
  },
  suggestions: {
    backgroundColor: solarTheme.color.surface,
    borderColor: solarTheme.color.line,
    borderRadius: solarTheme.radius.medium,
    borderWidth: 1,
    marginTop: solarTheme.space.sm,
    overflow: 'hidden',
  },
  suggestion: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    minHeight: 48,
    paddingHorizontal: solarTheme.space.md,
    paddingVertical: solarTheme.space.sm,
  },
  suggestionDivider: {
    borderBottomColor: solarTheme.color.line,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  suggestionText: {
    color: solarTheme.color.text,
    flex: 1,
    fontFamily: 'Outfit',
    fontSize: 13,
    lineHeight: 19,
  },
  attribution: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 10,
    paddingHorizontal: solarTheme.space.md,
    paddingVertical: solarTheme.space.sm,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.green,
    borderRadius: solarTheme.radius.small,
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    justifyContent: 'center',
    marginTop: solarTheme.space.lg,
    minHeight: 50,
    paddingHorizontal: solarTheme.space.lg,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitSemiBold',
    fontSize: 15,
  },
  locationResult: {
    backgroundColor: solarTheme.color.greenPale,
    borderRadius: solarTheme.radius.medium,
    marginTop: solarTheme.space.lg,
    padding: solarTheme.space.md,
  },
  locationResultHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
  },
  locationResultTitle: {
    color: solarTheme.color.green,
    fontFamily: 'OutfitSemiBold',
    fontSize: 14,
  },
  locationResultText: {
    color: solarTheme.color.text,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 18,
    marginTop: solarTheme.space.xs,
  },
  continueButton: {
    alignItems: 'center',
    backgroundColor: solarTheme.color.forest,
    borderRadius: solarTheme.radius.small,
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    justifyContent: 'center',
    marginTop: solarTheme.space.lg,
    minHeight: 52,
    paddingHorizontal: solarTheme.space.lg,
  },
  continueButtonDisabled: {
    backgroundColor: solarTheme.color.background,
    borderColor: solarTheme.color.line,
    borderWidth: 1,
  },
  continueButtonText: {
    color: solarTheme.color.surface,
    fontFamily: 'OutfitSemiBold',
    fontSize: 15,
  },
  continueButtonTextDisabled: {
    color: solarTheme.color.muted,
  },
  loadingPage: {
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
