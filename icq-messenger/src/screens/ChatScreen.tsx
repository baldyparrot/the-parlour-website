import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MessageBubble from '../components/MessageBubble';
import StatusDot from '../components/StatusDot';
import { useApp, useContact } from '../contexts/AppContext';
import { colors, spacing, radius, fontSizes, fontWeights } from '../theme';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const STATUS_LABELS: Record<string, string> = {
  online: 'Online',
  away: 'Away — will be back soon',
  occupied: 'Occupied — busy right now',
  dnd: 'Do Not Disturb',
  offline: 'Offline',
  invisible: 'Invisible',
};

export default function ChatScreen({ route, navigation }: Props) {
  const { conversationId, contactId } = route.params;
  const { state, dispatch } = useApp();
  const contact = useContact(contactId);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatRef = useRef<FlatList>(null);
  const typingDot1 = useRef(new Animated.Value(0)).current;
  const typingDot2 = useRef(new Animated.Value(0)).current;
  const typingDot3 = useRef(new Animated.Value(0)).current;
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const replyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conversation = state.conversations.find(c => c.id === conversationId);
  const messages = conversation?.messages ?? [];

  useEffect(() => {
    dispatch({ type: 'MARK_READ', conversationId });
  }, []);

  // Typing indicator animation
  useEffect(() => {
    if (!isTyping) return;
    const bounce = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -5, duration: 200, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.delay(600 - delay),
        ])
      );
    const a1 = bounce(typingDot1, 0);
    const a2 = bounce(typingDot2, 150);
    const a3 = bounce(typingDot3, 300);
    a1.start(); a2.start(); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [isTyping]);

  const scrollToBottom = () => {
    if (messages.length > 0) {
      flatRef.current?.scrollToEnd({ animated: true });
    }
  };

  useEffect(() => {
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, [messages.length]);

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed || !contact) return;
    setText('');
    dispatch({ type: 'SEND_MESSAGE', conversationId, text: trimmed });
    Keyboard.dismiss();

    // Simulate contact typing + reply
    if (['online', 'away'].includes(contact.status)) {
      setTimeout(() => setIsTyping(true), 800);
      const delay = 1500 + Math.random() * 1500;
      replyTimeout.current = setTimeout(() => {
        setIsTyping(false);
        dispatch({ type: 'SIMULATE_REPLY', conversationId, senderId: contactId });
      }, delay);
    }
  };

  if (!contact || !conversation) return null;

  const renderTypingIndicator = () => {
    if (!isTyping) return null;
    return (
      <View style={styles.typingRow}>
        <View style={[styles.typingAvatar, { backgroundColor: contact.avatarColor }]}>
          <Text style={{ fontSize: 12 }}>{contact.avatarEmoji}</Text>
        </View>
        <View style={styles.typingBubble}>
          {[typingDot1, typingDot2, typingDot3].map((dot, i) => (
            <Animated.View
              key={i}
              style={[styles.typingDot, { transform: [{ translateY: dot }] }]}
            />
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      {/* Custom header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={[styles.headerAvatar, { backgroundColor: contact.avatarColor }]}>
          <Text style={{ fontSize: 18 }}>{contact.avatarEmoji}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{contact.nickname}</Text>
          <View style={styles.headerStatusRow}>
            <StatusDot status={contact.status} size={7} pulse={contact.status === 'online'} />
            <Text style={styles.headerStatus}>
              {STATUS_LABELS[contact.status] ?? contact.status}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerActionBtn} activeOpacity={0.7}>
            <Text style={styles.headerActionIcon}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerActionBtn} activeOpacity={0.7}>
            <Text style={styles.headerActionIcon}>⋯</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* UIN strip */}
      <View style={styles.uinStrip}>
        <Text style={styles.uinText}>
          ICQ #{contact.uin}  ·  Joined {contact.joinedYear}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => {
            const isMe = item.senderId === 'me';
            const prevMsg = messages[index - 1];
            const showAvatar = !isMe && prevMsg?.senderId !== item.senderId;
            return (
              <MessageBubble
                message={item}
                isMe={isMe}
                sender={contact}
                showAvatar={showAvatar}
              />
            );
          }}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          ListFooterComponent={renderTypingIndicator}
        />

        {/* Input area */}
        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.inputActionBtn} activeOpacity={0.7}>
            <Text style={styles.inputActionIcon}>😊</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={t => {
              setText(t);
              if (typingTimeout.current) clearTimeout(typingTimeout.current);
            }}
            placeholder={`Message ${contact.nickname}...`}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={2000}
            returnKeyType={Platform.OS === 'ios' ? 'send' : 'default'}
            onSubmitEditing={Platform.OS === 'ios' ? send : undefined}
            blurOnSubmit={Platform.OS === 'ios'}
          />
          <TouchableOpacity style={styles.inputActionBtn} activeOpacity={0.7}>
            <Text style={styles.inputActionIcon}>📎</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={send}
            activeOpacity={0.8}
            disabled={!text.trim()}
          >
            <Text style={styles.sendIcon}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: Platform.OS === 'ios' ? spacing.lg : spacing.md,
  },
  backBtn: {
    padding: spacing.sm,
    marginRight: spacing.xs,
  },
  backArrow: {
    fontSize: 32,
    color: colors.icqGreen,
    lineHeight: 32,
    fontWeight: fontWeights.regular,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.textPrimary,
  },
  headerStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  headerStatus: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  headerActionBtn: {
    padding: spacing.sm,
  },
  headerActionIcon: {
    fontSize: 20,
  },
  uinStrip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    alignItems: 'center',
  },
  uinText: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  messageList: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  typingAvatar: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingBubble: {
    flexDirection: 'row',
    backgroundColor: colors.bubbleIn,
    borderRadius: radius.lg,
    borderBottomLeftRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.bubbleInBorder,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  inputActionBtn: {
    padding: spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 10 : spacing.sm,
  },
  inputActionIcon: {
    fontSize: 22,
  },
  input: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    maxHeight: 120,
    lineHeight: 22,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.icqGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  sendBtnDisabled: {
    backgroundColor: colors.bgCard,
  },
  sendIcon: {
    fontSize: 20,
    fontWeight: fontWeights.bold,
    color: colors.textInverse,
    lineHeight: 22,
  },
});
