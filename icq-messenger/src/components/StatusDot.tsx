import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { UserStatus } from '../types';
import { colors } from '../theme';

const STATUS_COLORS: Record<UserStatus, string> = {
  online: colors.statusOnline,
  away: colors.statusAway,
  occupied: colors.statusOccupied,
  dnd: colors.statusDnd,
  offline: colors.statusOffline,
  invisible: colors.statusInvisible,
};

interface Props {
  status: UserStatus;
  size?: number;
  pulse?: boolean;
}

export default function StatusDot({ status, size = 10, pulse = false }: Props) {
  const color = STATUS_COLORS[status];
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!pulse || status !== 'online') return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.8, duration: 1000, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse, status]);

  return (
    <View style={[styles.container, { width: size * 2, height: size * 2 }]}>
      {pulse && status === 'online' && (
        <Animated.View
          style={[
            styles.pulse,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              transform: [{ scale }],
              opacity,
            },
          ]}
        />
      )}
      <View
        style={[
          styles.dot,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
  },
  dot: {
    position: 'absolute',
  },
});
