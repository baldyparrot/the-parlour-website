import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  Platform,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ICQFlower from '../components/ICQFlower';
import ContactItem from '../components/ContactItem';
import StatusDot from '../components/StatusDot';
import { useApp } from '../contexts/AppContext';
import { colors, spacing, radius, fontSizes, fontWeights } from '../theme';
import { RootStackParamList } from '../navigation';
import { User, UserStatus } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Main'>;

const STATUS_LABELS: Record<UserStatus, string> = {
  online: 'Online',
  away: 'Away',
  occupied: 'Occupied',
  dnd: 'Do Not Disturb',
  offline: 'Offline',
  invisible: 'Invisible',
};

const STATUS_CYCLE: UserStatus[] = ['online', 'away', 'occupied', 'dnd', 'invisible', 'offline'];

export default function ContactListScreen({ navigation }: Props) {
  const { state, dispatch } = useApp();
  const [search, setSearch] = useState('');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const totalUnread = state.conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  const filtered = search.trim()
    ? state.contacts.filter(
        c =>
          c.nickname.toLowerCase().includes(search.toLowerCase()) ||
          c.fullName?.toLowerCase().includes(search.toLowerCase()) ||
          c.uin.includes(search)
      )
    : null;

  const onlineContacts = state.contacts.filter(c =>
    ['online', 'away', 'occupied', 'dnd'].includes(c.status)
  );
  const offlineContacts = state.contacts.filter(c => c.status === 'offline');

  const sections = filtered
    ? [{ title: `Results (${filtered.length})`, data: filtered }]
    : [
        { title: `Online — ${onlineContacts.length}`, data: onlineContacts },
        ...(offlineContacts.length > 0
          ? [{ title: `Offline — ${offlineContacts.length}`, data: offlineContacts }]
          : []),
      ];

  const openChat = (contactId: string) => {
    const conv = state.conversations.find(c => c.participantId === contactId);
    if (!conv) return;
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', conversationId: conv.id });
    dispatch({ type: 'MARK_READ', conversationId: conv.id });
    navigation.navigate('Chat', { conversationId: conv.id, contactId });
  };

  const cycleStatus = () => {
    const idx = STATUS_CYCLE.indexOf(state.currentUser.status);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    dispatch({ type: 'SET_STATUS', status: next });
    setStatusMenuOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ICQFlower size={28} />
          <View style={styles.headerInfo}>
            <Text style={styles.headerUin}>{state.currentUser.uin}</Text>
            <Text style={styles.headerNick}>{state.currentUser.nickname}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          {totalUnread > 0 && (
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>{totalUnread}</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
            style={styles.profileBtn}
          >
            <View style={[styles.myAvatar, { backgroundColor: '#1A3A0D' }]}>
              <Text style={{ fontSize: 16 }}>{state.currentUser.avatarEmoji}</Text>
            </View>
            <View style={styles.myStatusDot}>
              <StatusDot status={state.currentUser.status} size={9} pulse />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status bar strip */}
      <TouchableOpacity style={styles.statusStrip} onPress={cycleStatus} activeOpacity={0.8}>
        <StatusDot status={state.currentUser.status} size={8} />
        <Text style={styles.statusStripText}>
          {STATUS_LABELS[state.currentUser.status]}
        </Text>
        <Text style={styles.statusStripArrow}>▾</Text>
      </TouchableOpacity>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search contacts..."
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Contact list */}
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const conv = state.conversations.find(c => c.participantId === item.id);
          return (
            <ContactItem
              contact={item}
              conversation={conv}
              onPress={() => openChat(item.id)}
            />
          );
        }}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom toolbar */}
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolbarBtn} activeOpacity={0.7}>
          <Text style={styles.toolbarIcon}>➕</Text>
          <Text style={styles.toolbarLabel}>Add</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolbarBtn} activeOpacity={0.7}>
          <Text style={styles.toolbarIcon}>📋</Text>
          <Text style={styles.toolbarLabel}>Groups</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.toolbarBtn}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.toolbarIcon}>⚙️</Text>
          <Text style={styles.toolbarLabel}>Settings</Text>
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerInfo: {
    marginLeft: spacing.sm,
  },
  headerUin: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  headerNick: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.icqGreen,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  totalBadge: {
    backgroundColor: colors.icqGreen,
    borderRadius: radius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  totalBadgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.textInverse,
  },
  profileBtn: {
    position: 'relative',
  },
  myAvatar: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.icqGreen,
  },
  myStatusDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    backgroundColor: colors.bgSecondary,
    borderRadius: radius.full,
    padding: 1,
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  statusStripText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  statusStripArrow: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bgPrimary,
  },
  sectionTitle: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  listContent: {
    paddingBottom: 80,
  },
  toolbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: spacing.sm,
  },
  toolbarBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: 2,
  },
  toolbarIcon: {
    fontSize: 20,
  },
  toolbarLabel: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
});
