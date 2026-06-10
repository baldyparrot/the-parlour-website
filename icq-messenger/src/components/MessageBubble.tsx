import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Message, User } from '../types';
import { colors, spacing, radius, fontSizes } from '../theme';

interface Props {
  message: Message;
  isMe: boolean;
  sender?: User;
  showAvatar?: boolean;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message, isMe, sender, showAvatar }: Props) {
  if (message.type === 'system') {
    return (
      <View style={styles.systemContainer}>
        <Text style={styles.systemText}>{message.text}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.row, isMe && styles.rowMe]}>
      {!isMe && (
        <View style={styles.avatarSlot}>
          {showAvatar && sender && (
            <View style={[styles.avatar, { backgroundColor: sender.avatarColor }]}>
              <Text style={styles.avatarEmoji}>{sender.avatarEmoji}</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.bubbleWrap}>
        {!isMe && showAvatar && sender && (
          <Text style={styles.senderName}>{sender.nickname}</Text>
        )}
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          <Text style={[styles.text, isMe ? styles.textMe : styles.textThem]}>
            {message.text}
          </Text>
        </View>
        <Text style={[styles.timestamp, isMe && styles.timestampMe]}>
          {formatTime(message.timestamp)}
          {isMe && (
            <Text style={styles.readTick}>{message.read ? '  ✓✓' : '  ✓'}</Text>
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  rowMe: {
    flexDirection: 'row-reverse',
  },
  avatarSlot: {
    width: 32,
    marginRight: spacing.sm,
    alignItems: 'center',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 14,
  },
  bubbleWrap: {
    maxWidth: '72%',
  },
  senderName: {
    fontSize: fontSizes.xs,
    color: colors.icqGreen,
    marginBottom: 2,
    marginLeft: spacing.sm,
  },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bubbleMe: {
    backgroundColor: colors.bubbleOut,
    borderWidth: 1,
    borderColor: colors.bubbleOutBorder,
    borderBottomRightRadius: radius.sm,
  },
  bubbleThem: {
    backgroundColor: colors.bubbleIn,
    borderWidth: 1,
    borderColor: colors.bubbleInBorder,
    borderBottomLeftRadius: radius.sm,
  },
  text: {
    fontSize: fontSizes.md,
    lineHeight: 22,
  },
  textMe: {
    color: colors.bubbleOutText,
  },
  textThem: {
    color: colors.bubbleInText,
  },
  timestamp: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginTop: 3,
    marginLeft: spacing.sm,
  },
  timestampMe: {
    textAlign: 'right',
    marginLeft: 0,
    marginRight: spacing.sm,
  },
  readTick: {
    color: colors.icqGreen,
  },
  systemContainer: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  systemText: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    backgroundColor: colors.bgCard,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
});
