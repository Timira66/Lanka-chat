import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Phone, Video, MoreVertical, Smile, Paperclip, Camera, Mic, Send } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface Contact {
  id: string;
  username: string;
  profileImage?: string;
  isOnline: boolean;
  status: string;
}

export default function Chat() {
  const { contactId } = useParams<{ contactId: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const { messages, sendMessage, setActiveChat } = useChatStore();
  const [contact, setContact] = useState<Contact | null>(null);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMessages = contactId ? (messages[contactId] || []) : [];

  useEffect(() => {
    if (contactId) {
      setActiveChat(contactId);
      fetchContactDetails();
      fetchMessages();
    }
    return () => setActiveChat(null);
  }, [contactId]);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const fetchContactDetails = async () => {
    try {
      // In a real app, you'd have a specific endpoint for this
      const res = await fetch('/api/contacts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        const found = data.contacts.find((c: any) => c.id === contactId);
        if (found) setContact(found);
      }
    } catch (err) {
      console.error('Failed to fetch contact details', err);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/messages/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // Initialize messages in store if needed
        // For simplicity, we rely on the store's real-time updates mostly,
        // but ideally we'd load historical messages into the store here.
        // We'll just use the store for new messages in this simple version,
        // or we need an action to set initial messages.
      }
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !contactId) return;
    
    sendMessage(contactId, inputText.trim());
    setInputText('');
  };

  return (
    <div className="flex flex-col h-screen bg-[#0F172A] relative">
      {/* Ocean Background Mode */}
      <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="wave" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 25, 50 50 T 100 50" fill="none" stroke="#00E5FF" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#wave)" />
        </svg>
      </div>

      {/* Top Bar */}
      <div className="px-4 py-3 flex items-center justify-between bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-800 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/home')} className="text-slate-400 hover:text-white transition-colors p-1">
            <ArrowLeft size={24} />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden relative">
              {contact?.profileImage ? (
                <img src={contact.profileImage} alt={contact.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-600 text-white font-bold">
                  {contact?.username?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
            </div>
            <div>
              <h2 className="text-white font-semibold leading-tight">{contact?.username || 'Loading...'}</h2>
              <p className="text-xs text-[#00E5FF] font-medium">
                {contact?.isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <button className="hover:text-[#00E5FF] transition-colors"><Video size={22} /></button>
          <button className="hover:text-[#00E5FF] transition-colors"><Phone size={20} /></button>
          <button className="hover:text-white transition-colors"><MoreVertical size={22} /></button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 z-10 no-scrollbar">
        {chatMessages.map((msg, index) => {
          const isMe = msg.senderId === user?.id;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "flex flex-col max-w-[75%]",
                isMe ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div
                className={cn(
                  "px-4 py-2.5 rounded-2xl shadow-sm relative group",
                  isMe 
                    ? "bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] text-white rounded-tr-sm" 
                    : "bg-slate-800 text-slate-100 rounded-tl-sm border border-slate-700/50"
                )}
              >
                <p className="text-[15px] leading-relaxed break-words">{msg.content}</p>
                <div className={cn(
                  "flex items-center gap-1 mt-1 justify-end",
                  isMe ? "text-white/70" : "text-slate-400"
                )}>
                  <span className="text-[10px]">{format(new Date(msg.createdAt), 'HH:mm')}</span>
                  {isMe && (
                    <span className="text-[10px] font-bold tracking-tighter">
                      {msg.status === 'seen' ? <span className="text-[#00E5FF]">✓✓</span> : msg.status === 'delivered' ? '✓✓' : '✓'}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#0F172A]/90 backdrop-blur-md border-t border-slate-800 z-10">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <div className="flex-1 bg-slate-800/80 border border-slate-700 rounded-3xl flex items-center px-2 py-1 focus-within:ring-1 focus-within:ring-[#00E5FF]/50 transition-all">
            <button type="button" className="p-2 text-slate-400 hover:text-[#00E5FF] transition-colors">
              <Smile size={24} />
            </button>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Message..."
              className="flex-1 bg-transparent text-white placeholder:text-slate-500 px-2 py-2.5 max-h-32 min-h-[44px] resize-none focus:outline-none"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
            />
            <button type="button" className="p-2 text-slate-400 hover:text-white transition-colors">
              <Paperclip size={20} className="transform -rotate-45" />
            </button>
            <button type="button" className="p-2 text-slate-400 hover:text-white transition-colors">
              <Camera size={22} />
            </button>
          </div>
          
          {inputText.trim() ? (
            <motion.button
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              type="submit"
              className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] flex items-center justify-center text-white shadow-lg shadow-[#00E5FF]/20 flex-shrink-0"
            >
              <Send size={20} className="ml-1" />
            </motion.button>
          ) : (
            <button
              type="button"
              className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-[#00E5FF] hover:bg-slate-700 transition-colors flex-shrink-0"
            >
              <Mic size={22} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
