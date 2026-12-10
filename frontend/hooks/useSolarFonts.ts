import { useFonts } from 'expo-font';

export function useSolarFonts() {
  return useFonts({
    Outfit: require('../app/assets/fonts/Outfit-Regular.ttf'),
    OutfitMedium: require('../app/assets/fonts/Outfit-Medium.ttf'),
    OutfitSemiBold: require('../app/assets/fonts/Outfit-SemiBold.ttf'),
    OutfitBold: require('../app/assets/fonts/Outfit-Bold.ttf'),
  });
}
