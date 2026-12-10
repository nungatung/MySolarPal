import Header from '../components/ui/Header';  
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Font from 'expo-font';
import AdditionalInformation from '@/components/ui/AdditionalInformation';
import Footer from '@/components/ui/Footer';

const steps = ['Location & Usage', 'Component Details', 'Results'];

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

  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [address, setAddress] = useState('');
  const [buildingType, setBuildingType] = useState('Residential Home');
  const [loading, setLoading] = useState(false);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      'Outfit': require('./assets/fonts/Outfit-Regular.ttf'),
    }).then(() => setFontsLoaded(true));
  }, []);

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
          setSuggestionsError(error instanceof Error ? error.message : 'Address suggestions are unavailable.');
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

  if (!fontsLoaded) return null;

  const handleGeocodeAddress = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }

    setSuggestions([]);
    setLoading(true);

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${apiUrl}/api/geocode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address: address.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setLocationData(data);
        Alert.alert(
          'Location Found! ',
          `${data.display_name}\n\nCountry: ${data.country}\nRegion: ${data. state || data.region}`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', data.detail || data.error || 'Could not find location');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server.  Make sure your backend is running.');
      console.error('Geocoding error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!locationData) {
      Alert.alert('Error', 'Please verify your address first');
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

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#7fd3ab' }}>
      <Header />

      <View style={{ paddingTop: 80, alignItems: 'center' }}> 
        {/* Title + Subtitle */}
        <Text style={{
          fontSize: 22,
          fontFamily: 'Outfit',
          color: '#444',
          marginTop: 12,
          marginBottom: 25,
          textAlign: 'center',
          paddingHorizontal: 24,
        }}>
          Enter your address to get personalized solar system recommendations
          based on your location and energy needs. 
        </Text>

        {/* White Card Container */}
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 12,
          marginTop: 32,
          width: '92%',
          paddingVertical: 60,
          paddingHorizontal: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity:  0.1,
          shadowRadius: 6,
        }}>

          {/* Stepper */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
            {steps.map((label, idx) => (
              <View key={idx} style={{ alignItems: 'center', flex: 1 }}>
                <View style={{
                  backgroundColor: '#13b77c',
                  width: 34,
                  height: 34,
                  borderRadius: 16,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <Text style={{ fontSize: 18, color: '#fff', fontWeight: 'bold' }}>{idx + 1}</Text>
                </View>
                <Text style={{ fontSize: 16, marginTop: 6, textAlign: 'center', fontFamily: 'Outfit' }}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Building Type */}
          <Text style={{ fontFamily: 'Outfit', fontSize: 16, fontWeight: '600', color: '#4B5563', marginBottom: 8 }}>
            Building Type
          </Text>

          <View style={{
            backgroundColor: '#c8ecd9',
            paddingVertical: 14,
            paddingHorizontal: 12,
            borderRadius: 6,
            marginBottom: 16
          }}>
            <Text style={{ fontSize: 16, fontWeight: '500', fontFamily:'Outfit', color: '#065f46'}}>Residential Home</Text>
          </View>

          {/* Address Input */}
          <Text style={{ fontFamily: 'Outfit', fontSize: 16, fontWeight: '600', color: '#4B5563', marginBottom:  8 }}>
            Your Address
          </Text>

          <TextInput
            style={{
              backgroundColor: '#c8ecd9',
              borderRadius: 6,
              paddingVertical: 14,
              paddingHorizontal: 12,
              marginBottom: 12,
              fontSize: 16,
              fontFamily: 'Outfit',
              color: '#065f46',
            }}
            placeholder="123 Main St, City, Country or Postal Code"
            placeholderTextColor="#065f46"
            value={address}
            onChangeText={(value) => {
              setAddress(value);
              setSelectedAddress(false);
              setLocationData(null);
            }}
            autoCapitalize="words"
          />

          {suggestionsLoading && (
            <Text style={{ color: '#6B7280', fontFamily: 'Outfit', marginBottom: 12 }}>
              Searching New Zealand addresses...
            </Text>
          )}
          {suggestionsError && (
            <Text style={{ color: '#b42318', fontFamily: 'Outfit', marginBottom: 12 }}>
              {suggestionsError}
            </Text>
          )}
          {suggestions.length > 0 && (
            <View style={{
              backgroundColor: '#fff',
              borderColor: '#d1ded5',
              borderWidth: 1,
              borderRadius: 8,
              marginBottom: 12,
              overflow: 'hidden',
            }}>
              {suggestions.map((suggestion, index) => (
                <TouchableOpacity
                  key={suggestion.id}
                  accessibilityRole="button"
                  onPress={() => {
                    setAddress(suggestion.place_name);
                    setSelectedAddress(true);
                    setSuggestions([]);
                    setLocationData(null);
                  }}
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderBottomWidth: index < suggestions.length - 1 ? 1 : 0,
                    borderBottomColor: '#e5ece7',
                  }}>
                  <Text style={{ color: '#24352b', fontFamily: 'Outfit', fontSize: 15 }}>
                    {suggestion.place_name}
                  </Text>
                </TouchableOpacity>
              ))}
              <Text style={{
                color: '#6B7280',
                fontFamily: 'Outfit',
                fontSize: 11,
                paddingHorizontal: 14,
                paddingVertical: 8,
              }}>
                Address suggestions by Mapbox
              </Text>
            </View>
          )}

          {/* Verify Address Button */}
          <TouchableOpacity
            onPress={handleGeocodeAddress}
            disabled={loading || suggestionsLoading || !address.trim()}
            style={{
              backgroundColor: loading ?  '#86d6a9' : '#13b77c',
              paddingVertical: 12,
              paddingHorizontal: 20,
              borderRadius: 6,
              marginBottom: 24,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {loading ? (
              <>
                <ActivityIndicator color="white" size="small" />
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 15, marginLeft: 8 }}>
                  Verifying... 
                </Text>
              </>
            ) : (
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 15 }}>
                📍 Verify Address
              </Text>
            )}
          </TouchableOpacity>

          {/* Location Info Display */}
          {locationData && (
            <View style={{
              backgroundColor: '#e8f5e9',
              padding: 16,
              borderRadius: 6,
              marginBottom: 24,
              borderLeftWidth: 4,
              borderLeftColor: '#13b77c',
            }}>
              <Text style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: '600', color: '#2e7d32', marginBottom: 8 }}>
                ✓ Location Verified
              </Text>
              <Text style={{ fontFamily: 'Outfit', fontSize: 13, color: '#4B5563', marginBottom: 4 }}>
                📍 {locationData.city}, {locationData.state || locationData.region}
              </Text>
              <Text style={{ fontFamily: 'Outfit', fontSize: 13, color: '#4B5563', marginBottom: 4 }}>
                🌍 {locationData.country}
              </Text>
              <Text style={{ fontFamily: 'Outfit', fontSize: 13, color: '#4B5563' }}>
                ☀️ Estimated sun hours: {locationData.sunlight_hours}/day
              </Text>
            </View>
          )}

          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleContinue}
            disabled={!locationData}
            style={{
              backgroundColor:  locationData ? '#13b77c' : '#86d6a9',
              paddingVertical: 14,
              paddingHorizontal: 24,
              borderRadius: 6,
              alignSelf: 'flex-end',
            }}>
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 15 }}>Continue →</Text>
          </TouchableOpacity>

        </View>
        
      </View>
      <AdditionalInformation />
      <Footer />  
    </ScrollView> 
  );
}