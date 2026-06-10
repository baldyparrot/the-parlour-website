import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ICQFlower from '../components/ICQFlower';
import StatusDot from '../components/StatusDot';
import { useApp } from '../contexts/AppContext';
import { colors, spacing, radius, fontSizes, fontWeights } from '../theme';
import { RootStackParamList } from '../navigation';
import { UserStatus } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const STATUSES: { status: UserStatus; label: string; emoji: string }[] = [
  { status: 'online', label: 'Online', emoji: '🟢' },
  { status: 'away', label: 'Away', emoji: '🟡' },
  { status: 'occupied', label: 'Occupied', emoji: '🔴' },
  { status: 'dnd', label: 'Do Not Disturb', emoji: '⛔' },
  { status: 'invisible', label: 'Invisible', emoji: '👻' },
  { status: 'offline', label: 'Appear Offline', emoji: '⚫' },
];

export default function ProfileScreen({ navigation }: Props) {
  const { state, dispatch } = useApp();
  const { currentUser } = state;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile & Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={[styles.bigAvatar, { backgroundColor: '#1A3A0D' }]}>
              <Text style={styles.bigAvatarEmoji}>{currentUser.avatarEmoji}</Text>
            </View>
            <View style={styles.myStatusDot}>
              <StatusDot status={currentUser.status} size={14} pulse />
            </View>
          </View>
          <Text style={styles.profileNick}>{currentUser.nickname}</Text>
          <View style={styles.uinRow}>
            <ICQFlower size={16} />
            <Text style={styles.profileUin}>#{currentUser.uin}</Text>
          </View>
          {currentUser.statusMessage ? (
            <Text style={styles.profileStatusMsg}>"{currentUser.statusMessage}"</Text>
          ) : null}
          <View style={styles.profileMeta}>
            <Text style={styles.metaItem}>⭐ Member since {currentUser.joinedYear}</Text>
            <Text style={styles.metaDivider}>·</Text>
            <Text style={styles.metaItem}>🔒 E2E Encrypted</Text>
          </View>
        </View>

        {/* Status section */}
        <Text style={styles.sectionLabel}>MY STATUS</Text>
        <View style={styles.statusGrid}>
          {STATUSES.map(({ status, label, emoji }) => {
            const active = currentUser.status === status;
            return (
              <TouchableOpacity
                key={status}
                style={[styles.statusChip, active && styles.statusChipActive]}
                onPress={() => dispatch({ type: 'SET_STATUS', status })}
                activeOpacity={0.7}
              >
                <StatusDot status={status} size={8} />
                <Text style={[styles.statusChipText, active && styles.statusChipTextActive]}>
                  {label}
                </Text>
                {active && <Text style={styles.statusCheck}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Settings rows */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.settingsList}>
          {[
            { icon: '🔔', label: 'Notifications', sub: 'All messages' },
            { icon: '🎵', label: 'Sounds', sub: 'Uh oh! & more' },
            { icon: '🎨', label: 'Themes', sub: 'Dark (ICQ Classic)' },
            { icon: '🔒', label: 'Privacy & Security', sub: 'End-to-end encrypted' },
            { icon: '💾', label: 'Data & Storage', sub: 'Manage local data' },
            { icon: '📱', label: 'Linked Devices', sub: 'iPhone, Mac' },
          ].map(({ icon, label, sub }) => (
            <TouchableOpacity key={label} style={styles.settingRow} activeOpacity={0.7}>
              <Text style={styles.settingIcon}>{icon}</Text>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>{label}</Text>
                <Text style={styles.settingSub}>{sub}</Text>
              </View>
              <Text style={styles.settingChevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => navigation.replace('Login')}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>ICQ Messenger · v2.0.0 · Built with ❤️</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    padding: spacing.sm,
    width: 40,
  },
  backArrow: {
    fontSize: 32,
    color: colors.icqGreen,
    lineHeight: 32,
  },
  headerTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    color: colors.textPrimary,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: 48,
  },
  profileCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xxl,
  },
  profileTop: {
    position: 'relative',
    marginBottom: spacing.lg,
  },
  bigAvatar: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.icqGreen,
  },
  bigAvatarEmoji: {
    fontSize: 40,
  },
  myStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.bgCard,
    borderRadius: radius.full,
    padding: 2,
  },
  profileNick: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  uinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  profileUin: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  profileStatusMsg: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  profileMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaItem: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  metaDivider: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  sectionLabel: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  statusChipActive: {
    borderColor: colors.icqGreen,
    backgroundColor: colors.icqGreenSubtle,
  },
  statusChipText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  statusChipTextActive: {
    color: colors.icqGreen,
    fontWeight: fontWeights.medium,
  },
  statusCheck: {
    fontSize: fontSizes.xs,
    color: colors.icqGreen,
    fontWeight: fontWeights.bold,
  },
  settingsList: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xxl,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
    gap: spacing.md,
  },
  settingIcon: {
    fontSize: 22,
    width: 28,
    textAlign: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    fontWeight: fontWeights.medium,
  },
  settingSub: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  settingChevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
  signOutBtn: {
    backgroundColor: 'rgba(230, 57, 70, 0.15)',
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(230, 57, 70, 0.3)',
    marginBottom: spacing.lg,
  },
  signOutText: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: '#E63946',
  },
  versionText: {
    textAlign: 'center',
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
});
