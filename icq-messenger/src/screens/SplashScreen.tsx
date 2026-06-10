import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ICQFlower from '../components/ICQFlower';
import { colors, fontSizes, fontWeights } from '../theme';
import { RootStackParamList } from '../navigation';

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const flowerScale = useRef(new Animated.Value(0)).current;
  const flowerOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const uhoOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Flower blooms in
      Animated.parallel([
        Animated.spring(flowerScale, {
          toValue: 1,
          tension: 60,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(flowerOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      // Title fades in
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 400,
        delay: 100,
        useNativeDriver: true,
      }),
      // Subtitle fades in
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // "Uh Oh!" flashes
      Animated.sequence([
        Animated.timing(uhoOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(uhoOpacity, { toValue: 0, duration: 200, delay: 400, useNativeDriver: true }),
      ]),
      // Progress bar fills
      Animated.timing(progressWidth, {
        toValue: width * 0.6,
        duration: 900,
        useNativeDriver: false,
      }),
    ]).start(() => {
      navigation.replace('Login');
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Animated.View
        style={[
          styles.flowerWrap,
          { opacity: flowerOpacity, transform: [{ scale: flowerScale }] },
        ]}
      >
        <ICQFlower size={100} />
      </Animated.View>

      <Animated.View style={{ opacity: titleOpacity, alignItems: 'center' }}>
        <Text style={styles.title}>ICQ</Text>
        <Text style={styles.version}>Messenger</Text>
      </Animated.View>

      <Animated.Text style={[styles.uhoh, { opacity: uhoOpacity }]}>
        Uh oh! 🔔
      </Animated.Text>

      <Animated.View style={{ opacity: subtitleOpacity, alignItems: 'center', marginTop: 40 }}>
        <Text style={styles.tagline}>Messaging since 1996.</Text>
        <Text style={styles.tagline2}>Better than ever.</Text>
      </Animated.View>

      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
      </View>

      <Text style={styles.footer}>© ICQ · Made with ❤️</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  flowerWrap: {
    marginBottom: 8,
    shadowColor: colors.icqGreen,
    shadowOpacity: 0.6,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20,
  },
  title: {
    fontSize: 64,
    fontWeight: fontWeights.heavy,
    color: colors.icqGreen,
    letterSpacing: 8,
    lineHeight: 72,
  },
  version: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
    letterSpacing: 6,
    textTransform: 'uppercase',
    marginTop: -4,
  },
  uhoh: {
    fontSize: fontSizes.xl,
    color: colors.icqYellow,
    fontWeight: fontWeights.bold,
    marginVertical: 8,
  },
  tagline: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  tagline2: {
    fontSize: fontSizes.md,
    color: colors.icqGreen,
    textAlign: 'center',
    fontWeight: fontWeights.medium,
  },
  progressTrack: {
    width: width * 0.6,
    height: 3,
    backgroundColor: colors.bgCard,
    borderRadius: 3,
    marginTop: 48,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.icqGreen,
    borderRadius: 3,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
});
