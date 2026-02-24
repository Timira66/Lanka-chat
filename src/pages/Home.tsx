import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Settings, Plus, MessageCircle, MoreVertical, UserPlus, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { format } from 'date-fns';

interface ChatPreview {
  contactId: string;
  username: string;
  profileImage?: string;
  isOnline: boolean;
  lastMessage: string;
  lastMessageTime: string;
  status: string;
  senderId: string;
}

export default function Home() {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactEmail, setNewContactEmail] = useState('');
  const [addContactError, setAddContactError] = useState('');
  const [addContactSuccess, setAddContactSuccess] = useState('');

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const res = await fetch('/api/messages/recent/chats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setChats(data.chats);
      }
    } catch (err) {
      console.error('Failed to fetch chats', err);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddContactError('');
    setAddContactSuccess('');

    try {
      const res = await fetch('/api/contacts/add', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email: newContactEmail })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setAddContactSuccess('Contact added successfully!');
      setNewContactEmail('');
      setTimeout(() => setShowAddContact(false), 2000);
      
      // Refresh chats or contacts list
      fetchChats();
    } catch (err: any) {
      setAddContactError(err.message);
    }
  };

  const filteredChats = chats.filter(chat => 
    chat.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col">
      {/* Top Bar */}
      <div className="px-6 py-4 flex items-center justify-between bg-[#0F172A]/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] rounded-xl flex items-center justify-center shadow-lg shadow-[#00E5FF]/20">
            <MessageCircle size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">LankaChat</h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/settings')} className="text-slate-400 hover:text-white transition-colors">
            <Settings size={24} />
          </button>
          <Link to="/profile">
            <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden border-2 border-slate-600">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-600 text-white font-bold">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 py-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={20} className="text-slate-500" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 transition-all placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Stories / Status (Horizontal Scroll) */}
      <div className="px-6 py-2 flex gap-4 overflow-x-auto no-scrollbar">
        <div className="flex flex-col items-center gap-2 min-w-[72px]">
          <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-dashed border-slate-600 flex items-center justify-center relative">
            <Plus size={24} className="text-slate-400" />
            <div className="absolute bottom-0 right-0 w-5 h-5 bg-[#00E5FF] rounded-full flex items-center justify-center border-2 border-[#0F172A]">
              <Plus size={12} className="text-black" />
            </div>
          </div>
          <span className="text-xs text-slate-400">Add Status</span>
        </div>
        
        {/* Mock Statuses */}
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2 min-w-[72px]">
            <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#0D47A1] to-[#00E5FF]">
              <div className="w-full h-full rounded-full bg-slate-700 border-2 border-[#0F172A] overflow-hidden">
                <img src={`https://picsum.photos/seed/${i}/100/100`} alt="Status" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
            <span className="text-xs text-slate-300 truncate w-full text-center">User {i}</span>
          </div>
        ))}
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-4 py-2 mt-4">
        {filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-500">
            <MessageCircle size={48} className="mb-4 opacity-20" />
            <p>No chats found</p>
          </div>
        ) : (
          filteredChats.map((chat) => (
            <motion.div
              key={chat.contactId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => navigate(`/chat/${chat.contactId}`)}
              className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-800/50 cursor-pointer transition-colors mb-2"
            >
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-slate-700 overflow-hidden">
                  {chat.profileImage ? (
                     <img src={chat.profileImage} alt={chat.username} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-600 text-white font-bold text-lg">
                      {chat.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                {chat.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#0F172A]"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-white font-semibold truncate">{chat.username}</h3>
                  <span className="text-xs text-slate-500 whitespace-nowrap ml-2">
                    {format(new Date(chat.lastMessageTime), 'HH:mm')}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {chat.senderId === user?.id && (
                    <span className="text-xs text-slate-500">
                      {chat.status === 'seen' ? '✓✓' : chat.status === 'delivered' ? '✓✓' : '✓'}
                    </span>
                  )}
                  <p className="text-sm text-slate-400 truncate">{chat.lastMessage}</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => setShowAddContact(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] rounded-2xl flex items-center justify-center shadow-lg shadow-[#00E5FF]/30 hover:shadow-[#00E5FF]/50 transition-all active:scale-95 z-30"
      >
        <MessageCircle size={24} className="text-white" />
      </button>

      {/* Add Contact Modal */}
      <AnimatePresence>
        {showAddContact && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#1E293B] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-700"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={24} className="text-[#00E5FF]" />
                  Add Contact
                </h2>
                <button onClick={() => setShowAddContact(false)} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddContact} className="space-y-4">
                {addContactError && <p className="text-red-400 text-sm">{addContactError}</p>}
                {addContactSuccess && <p className="text-green-400 text-sm">{addContactSuccess}</p>}
                
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="user@example.com"
                    required
                    className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50"
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#0D47A1] to-[#00E5FF] text-white font-semibold rounded-xl py-3 shadow-lg hover:shadow-[#00E5FF]/25 transition-all"
                >
                  Add to Contacts
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
