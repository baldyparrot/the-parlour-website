import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, Message, User, UserStatus } from '../types';
import {
  currentUser as defaultUser,
  contacts as defaultContacts,
  conversations as defaultConversations,
  contactGroups as defaultGroups,
} from '../data/mockData';

type Action =
  | { type: 'SEND_MESSAGE'; conversationId: string; text: string }
  | { type: 'SET_ACTIVE_CONVERSATION'; conversationId: string | null }
  | { type: 'MARK_READ'; conversationId: string }
  | { type: 'SET_STATUS'; status: UserStatus }
  | { type: 'TOGGLE_GROUP'; groupId: string }
  | { type: 'SIMULATE_REPLY'; conversationId: string; senderId: string };

const initialState: AppState = {
  currentUser: defaultUser,
  contacts: defaultContacts,
  conversations: defaultConversations,
  groups: defaultGroups,
  activeConversationId: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SEND_MESSAGE': {
      const newMsg: Message = {
        id: `msg_${Date.now()}`,
        conversationId: action.conversationId,
        senderId: 'me',
        text: action.text,
        timestamp: new Date(),
        read: true,
        type: 'text',
      };
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.conversationId
            ? { ...conv, messages: [...conv.messages, newMsg], lastMessage: newMsg }
            : conv
        ),
      };
    }

    case 'SIMULATE_REPLY': {
      const replies = [
        'haha yeah totally agree',
        '😂😂😂',
        'omg no way!!',
        'wait really?? tell me more',
        'lol ok that\'s actually funny',
        'brb one sec',
        '👍👍',
        'same tbh',
      ];
      const text = replies[Math.floor(Math.random() * replies.length)];
      const newMsg: Message = {
        id: `msg_${Date.now()}`,
        conversationId: action.conversationId,
        senderId: action.senderId,
        text,
        timestamp: new Date(),
        read: false,
        type: 'text',
      };
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.conversationId
            ? {
                ...conv,
                messages: [...conv.messages, newMsg],
                lastMessage: newMsg,
                unreadCount: conv.id === state.activeConversationId ? 0 : conv.unreadCount + 1,
              }
            : conv
        ),
      };
    }

    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversationId: action.conversationId };

    case 'MARK_READ':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === action.conversationId
            ? { ...conv, unreadCount: 0, messages: conv.messages.map(m => ({ ...m, read: true })) }
            : conv
        ),
      };

    case 'SET_STATUS':
      return {
        ...state,
        currentUser: { ...state.currentUser, status: action.status },
      };

    case 'TOGGLE_GROUP':
      return {
        ...state,
        groups: state.groups.map(g =>
          g.id === action.groupId ? { ...g, collapsed: !g.collapsed } : g
        ),
      };

    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useContact(id: string): User | undefined {
  const { state } = useApp();
  return state.contacts.find(c => c.id === id);
}
