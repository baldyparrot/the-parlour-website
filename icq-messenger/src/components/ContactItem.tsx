import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { User, Conversation } from '../types';
import StatusDot from './StatusDot';
import { colors, spacing, radius, fontSizes, fontWeights } from '../theme';

interface Props {
  contact: User;
  conversation?: Conversation;
  onPress: () => void;
}

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export default function ContactItem({ contact, conversation, onPress }: Props) {
  const lastMsg = conversation?.messages[conversation.messages.length - 1];
  const unread = (conversation?.unreadCount ?? 0) > 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.avatar, { backgroundColor: contact.avatarColor }]}>
        <Text style={styles.avatarEmoji}>{contact.avatarEmoji}</Text>
        <View style={styles.statusBadge}>
          <StatusDot status={contact.status} size={8} pulse={contact.status === 'online'} />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.nickname, unread && styles.nicknameUnread]} numberOfLines={1}>
            {contact.nickname}
          </Text>
          {lastMsg && (
            <Text style={styles.time}>{timeAgo(lastMsg.timestamp)}</Text>
          )}
        </View>
        <View style={styles.row}>
          <Text
            style={[styles.preview, unread && styles.previewUnread]}
            numberOfLines={1}
          >
            {lastMsg?.text ?? contact.statusMessage ?? ' '}
          </Text>
          {unread && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{conversation!.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    position: 'relative',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  statusBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.full,
    padding: 1,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nickname: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  nicknameUnread: {
    fontWeight: fontWeights.bold,
    color: colors.white,
  },
  time: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginLeft: spacing.xs,
  },
  preview: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  previewUnread: {
    color: colors.textPrimary,
  },
  badge: {
    backgroundColor: colors.icqGreen,
    borderRadius: radius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: fontWeights.bold,
    color: colors.textInverse,
  },
});
