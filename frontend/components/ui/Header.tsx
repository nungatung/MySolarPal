import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Battery, Sun } from 'lucide-react-native';
import { solarTheme } from '@/constants/SolarTheme';

export default function Header() {
  return (
    <View style={styles.bar}>
      <View style={styles.content}>
        <View style={styles.mark}>
          <Sun size={24} color={solarTheme.color.green} strokeWidth={2.2} />
          <Battery size={24} color={solarTheme.color.green} strokeWidth={2.2} />
        </View>
        <View>
          <Text style={styles.name}>MySolarPal</Text>
          <Text style={styles.caption}>Solar planning for New Zealand</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: solarTheme.color.surface,
    borderBottomColor: solarTheme.color.line,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: solarTheme.space.lg,
    paddingVertical: solarTheme.space.md,
  },
  content: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: solarTheme.space.sm,
    maxWidth: 1120,
    width: '100%',
  },
  mark: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: solarTheme.space.xs,
    justifyContent: 'center',
    marginRight: solarTheme.space.xs,
  },
  name: {
    color: solarTheme.color.ink,
    fontFamily: 'Outfit',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 21,
  },
  caption: {
    color: solarTheme.color.muted,
    fontFamily: 'Outfit',
    fontSize: 12,
    lineHeight: 16,
  },
});
