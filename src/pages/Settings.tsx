import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Key, Lock, Bell, Database, HelpCircle, Info, Moon } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();

  const SettingItem = ({ icon: Icon, title, subtitle }: { icon: any, title: string, subtitle: string }) => (
    <button className="w-full flex items-center gap-4 p-4 hover:bg-slate-800/50 transition-colors">
      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
        <Icon size={20} />
      </div>
      <div className="flex-1 text-left">
        <h4 className="text-white font-medium">{title}</h4>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col">
      {/* Top Bar */}
      <div className="px-4 py-4 flex items-center gap-4 bg-[#0F172A]/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-800">
        <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-white">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <SettingItem icon={Key} title="Account" subtitle="Security notifications, change email" />
        <SettingItem icon={Lock} title="Privacy" subtitle="Block contacts, disappearing messages" />
        <SettingItem icon={Bell} title="Notifications" subtitle="Message, group & call tones" />
        <SettingItem icon={Database} title="Storage and Data" subtitle="Network usage, auto-download" />
        <SettingItem icon={Moon} title="Theme" subtitle="Dark, Light, Auto" />
        <SettingItem icon={HelpCircle} title="Help" subtitle="Help center, contact us, privacy policy" />
        
        <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col items-center text-slate-500">
          <div className="w-12 h-12 bg-gradient-to-br from-[#0D47A1] to-[#00E5FF] rounded-xl flex items-center justify-center mb-2 opacity-50">
            <Info size={24} className="text-white" />
          </div>
          <p className="font-medium">LankaChat</p>
          <p className="text-xs">Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
