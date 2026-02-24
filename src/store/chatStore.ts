import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from './authStore';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: string;
  status: 'sent' | 'delivered' | 'seen';
  createdAt: string;
}

interface ChatStore {
  socket: Socket | null;
  messages: Record<string, Message[]>; // contactId -> messages
  activeChat: string | null;
  connectSocket: () => void;
  disconnectSocket: () => void;
  setActiveChat: (contactId: string | null) => void;
  sendMessage: (receiverId: string, content: string, type?: string) => void;
  addMessage: (contactId: string, message: Message) => void;
  updateMessageStatus: (messageId: string, status: 'sent' | 'delivered' | 'seen') => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  socket: null,
  messages: {},
  activeChat: null,

  connectSocket: () => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    // Use empty string for relative URL to connect to the same host
    const socket = io('', {
      auth: { token }
    });

    socket.on('message:receive', (message: Message) => {
      const { senderId } = message;
      get().addMessage(senderId, message);
      
      // If active chat is the sender, mark as seen
      if (get().activeChat === senderId) {
        socket.emit('message:seen', { messageId: message.id, senderId });
      }
    });

    socket.on('message:status', ({ id, status }) => {
      get().updateMessageStatus(id, status);
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },

  setActiveChat: (contactId) => set({ activeChat: contactId }),

  sendMessage: (receiverId, content, type = 'text') => {
    const { socket, addMessage } = get();
    const user = useAuthStore.getState().user;
    if (!socket || !user) return;

    const id = crypto.randomUUID();
    const message: Message = {
      id,
      senderId: user.id,
      receiverId,
      content,
      type,
      status: 'sent',
      createdAt: new Date().toISOString()
    };

    socket.emit('message:send', message);
    addMessage(receiverId, message);
  },

  addMessage: (contactId, message) => set((state) => {
    const existingMessages = state.messages[contactId] || [];
    // Prevent duplicates
    if (existingMessages.some(m => m.id === message.id)) return state;
    return {
      messages: {
        ...state.messages,
        [contactId]: [...existingMessages, message]
      }
    };
  }),

  updateMessageStatus: (messageId, status) => set((state) => {
    const newMessages = { ...state.messages };
    for (const contactId in newMessages) {
      newMessages[contactId] = newMessages[contactId].map(msg => 
        msg.id === messageId ? { ...msg, status } : msg
      );
    }
    return { messages: newMessages };
  })
}));
