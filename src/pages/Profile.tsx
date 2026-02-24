import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, LogOut, Shield, Bell, Image as ImageIcon, Ban, Camera } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col">
      {/* Top Bar */}
      <div className="px-4 py-4 flex items-center gap-4 bg-[#0F172A]/80 backdrop-blur-md sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-white">Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        {/* Profile Header */}
        <div className="flex flex-col items-center pt-8 pb-6 border-b border-slate-800">
          <div className="relative mb-4">
            <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-[#0F172A] shadow-xl shadow-[#00E5FF]/10 overflow-hidden">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] text-white font-bold text-4xl">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-10 h-10 bg-[#00E5FF] rounded-full flex items-center justify-center border-4 border-[#0F172A] text-black hover:scale-105 transition-transform">
              <Camera size={18} />
            </button>
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-1">{user?.username}</h2>
          <p className="text-slate-400 text-sm">{user?.email}</p>
        </div>

        {/* Info Sections */}
        <div className="p-4 space-y-6">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-semibold text-[#00E5FF] uppercase tracking-wider">About</h3>
              <button className="text-slate-400 hover:text-white"><Edit2 size={16} /></button>
            </div>
            <p className="text-white">{user?.status || 'Hey there! I am using LankaChat.'}</p>
          </div>

          <div className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700/50">
            <button className="w-full flex items-center gap-4 p-4 hover:bg-slate-700/50 transition-colors border-b border-slate-700/50">
              <ImageIcon size={24} className="text-slate-400" />
              <div className="flex-1 text-left">
                <h4 className="text-white font-medium">Media, Links, and Docs</h4>
                <p className="text-xs text-slate-500">24 items</p>
              </div>
            </button>
            <button className="w-full flex items-center gap-4 p-4 hover:bg-slate-700/50 transition-colors border-b border-slate-700/50">
              <Shield size={24} className="text-slate-400" />
              <div className="flex-1 text-left">
                <h4 className="text-white font-medium">Privacy</h4>
                <p className="text-xs text-slate-500">Last seen, Profile photo, About</p>
              </div>
            </button>
            <button className="w-full flex items-center gap-4 p-4 hover:bg-slate-700/50 transition-colors border-b border-slate-700/50">
              <Bell size={24} className="text-slate-400" />
              <div className="flex-1 text-left">
                <h4 className="text-white font-medium">Notifications</h4>
                <p className="text-xs text-slate-500">Message, group & call tones</p>
              </div>
            </button>
            <button className="w-full flex items-center gap-4 p-4 hover:bg-slate-700/50 transition-colors">
              <Ban size={24} className="text-slate-400" />
              <div className="flex-1 text-left">
                <h4 className="text-white font-medium">Blocked Contacts</h4>
                <p className="text-xs text-slate-500">None</p>
              </div>
            </button>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-4 bg-red-500/10 text-red-400 rounded-2xl border border-red-500/20 hover:bg-red-500/20 transition-colors font-medium"
          >
            <LogOut size={20} />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
