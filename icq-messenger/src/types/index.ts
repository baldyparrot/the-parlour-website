export type UserStatus = 'online' | 'away' | 'occupied' | 'dnd' | 'offline' | 'invisible';

export interface User {
  id: string;
  uin: string; // ICQ number e.g. "123456789"
  nickname: string;
  fullName?: string;
  status: UserStatus;
  statusMessage?: string;
  avatarEmoji: string;
  avatarColor: string;
  email?: string;
  joinedYear: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: Date;
  read: boolean;
  type: 'text' | 'system';
}

export interface Conversation {
  id: string;
  participantId: string; // the other person
  messages: Message[];
  lastMessage?: Message;
  unreadCount: number;
}

export interface ContactGroup {
  id: string;
  name: string;
  contactIds: string[];
  collapsed: boolean;
}

export interface AppState {
  currentUser: User;
  contacts: User[];
  conversations: Conversation[];
  groups: ContactGroup[];
  activeConversationId: string | null;
}
