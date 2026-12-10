import { StyleSheet, Text, View } from 'react-native';
import { solarTheme } from '@/constants/SolarTheme';

const steps = ['Location', 'Energy use', 'Results'];

export default function DesignProgress({ step }: { step: 2 | 3 }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of 3: ${steps[step - 1]}`}
      accessibilityValue={{ min: 1, max: 3, now: step }}
      style={styles.container}>
      <View style={styles.labels}>
        {steps.map((label, index) => (
          <Text
            key={label}
            style={[styles.label, index + 1 <= step && styles.labelActive]}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.track}>
        {steps.map((label, index) => (
          <View
            key={label}
            style={[styles.segment, index + 1 <= step && styles.segmentActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: solarTheme.space.sm,
    marginBottom: solarTheme.space.xl,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: solarTheme.color.muted,
    fontFamily: 'OutfitMedium',
    fontSize: 13,
  },
  labelActive: {
    color: solarTheme.color.ink,
  },
  track: {
    flexDirection: 'row',
    gap: solarTheme.space.xs,
  },
  segment: {
    backgroundColor: solarTheme.color.line,
    borderRadius: 2,
    flex: 1,
    height: 4,
  },
  segmentActive: {
    backgroundColor: solarTheme.color.green,
  },
});
