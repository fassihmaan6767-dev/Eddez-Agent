
import React, { useState } from 'react';
import { ChatSession, KnowledgeItem, User, UserSettings } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  knowledgeBase: KnowledgeItem[];
  setKnowledgeBase: React.Dispatch<React.SetStateAction<KnowledgeItem[]>>;
  settings: UserSettings;
  setSettings: (settings: UserSettings) => void;
  isOpen: boolean;
  onToggle: () => void;
  user: User | null;
  onLogout: () => void;
  showTutorial: boolean; // New Prop for Onboarding Popup
  onCloseTutorial: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions,
  currentSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  knowledgeBase, 
  setKnowledgeBase, 
  settings,
  setSettings,
  isOpen, 
  onToggle, 
  user, 
  onLogout,
  showTutorial,
  onCloseTutorial
}) => {
  const [newTopic, setNewTopic] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newButtonName, setNewButtonName] = useState('');
  const [newButtonUrl, setNewButtonUrl] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showLanguageOptions, setShowLanguageOptions] = useState(false);

  const isAdmin = user?.role === 'admin';

  const filteredSessions = sessions.filter(session => 
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddKB = () => {
    if (newTopic.trim() && newContent.trim()) {
      const newItem: KnowledgeItem = {
        id: crypto.randomUUID(),
        topic: newTopic,
        content: newContent,
        buttonName: newButtonName.trim() || undefined,
        buttonUrl: newButtonUrl.trim() || undefined
      };
      setKnowledgeBase(prev => [...prev, newItem]);
      setNewTopic('');
      setNewContent('');
      setNewButtonName('');
      setNewButtonUrl('');
    }
  };

  const handleDeleteKB = (id: string) => {
    setKnowledgeBase(prev => prev.filter(item => item.id !== id));
  };

  const setLanguage = (lang: 'english' | 'roman_urdu') => {
    setSettings({
      ...settings,
      language: lang
    });
    setShowLanguageOptions(false);
  };

  const setTone = (tone: 'casual' | 'normal' | 'professional') => {
    setSettings({ ...settings, tone });
  };

  const toggleTheme = () => {
    setSettings({ ...settings, theme: settings.theme === 'light' ? 'dark' : 'light' });
    if(showTutorial) onCloseTutorial(); // Close tutorial when user interacts
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-72 glass-panel border-r-0 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shadow-2xl md:shadow-none md:m-4 md:rounded-[2rem] overflow-visible`}>
      <div className="h-full flex flex-col p-5 overflow-hidden">
        
        {/* Top Section */}
        <div className="flex flex-col gap-4 mb-4">
            {/* Search */}
            <div className="relative w-full">
                <input 
                    type="text" 
                    placeholder="Search chats..." 
                    className="w-full pl-9 pr-4 py-3 bg-white/40 dark:bg-slate-800/40 border border-white/40 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:bg-white/70 dark:focus:bg-slate-800/70 transition-all placeholder-slate-500 dark:placeholder-slate-400 shadow-sm text-slate-800 dark:text-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>

            {/* New Chat */}
            <div className="flex items-center gap-2">
                <button 
                    onClick={onNewChat}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white py-3 px-4 rounded-xl shadow-lg shadow-slate-300/20 dark:shadow-indigo-900/40 transition-all active:scale-95 group relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    <span className="font-semibold text-sm">New Chat</span>
                </button>
                
                <button onClick={onToggle} className="md:hidden text-slate-600 dark:text-slate-300 hover:text-slate-900 p-3 bg-white/50 dark:bg-slate-800/50 rounded-xl border border-white/50 dark:border-slate-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 px-1">
            <div>
                <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-1">Your Chats</h3>
                <div className="space-y-1.5">
                    {filteredSessions.length === 0 ? (
                        <p className="text-center text-xs text-slate-400 dark:text-slate-500 py-4 italic">No chats found.</p>
                    ) : (
                        filteredSessions.map(session => (
                            <div 
                                key={session.id}
                                className={`group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                                    currentSessionId === session.id 
                                    ? 'bg-white/70 dark:bg-slate-700/70 shadow-sm border border-white/60 dark:border-slate-600' 
                                    : 'hover:bg-white/40 dark:hover:bg-slate-800/40 border border-transparent hover:border-white/30 dark:hover:border-slate-700'
                                }`}
                                onClick={() => onSelectSession(session.id)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 shrink-0 ${currentSessionId === session.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                                
                                <span className={`flex-1 text-sm truncate ${currentSessionId === session.id ? 'text-slate-800 dark:text-white font-medium' : 'text-slate-600 dark:text-slate-400'}`}>
                                    {session.title}
                                </span>

                                <div className="relative">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenuId(activeMenuId === session.id ? null : session.id);
                                        }}
                                        className={`p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors ${activeMenuId === session.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                        </svg>
                                    </button>
                                    
                                    {activeMenuId === session.id && (
                                        <div className="absolute right-0 top-full mt-1 w-24 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-lg shadow-xl border border-white/50 dark:border-slate-600 z-20 overflow-hidden">
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeleteSession(session.id);
                                                    setActiveMenuId(null);
                                                }}
                                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-left"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="border-t border-slate-200/50 dark:border-slate-700/50 my-4"></div>

            {/* Settings */}
            <div className="relative bg-white/40 dark:bg-slate-800/40 backdrop-blur-md p-4 rounded-2xl border border-white/50 dark:border-slate-700 shadow-sm transition-colors duration-300">
                
                {/* ONBOARDING COACH MARK POPUP */}
                {showTutorial && (
                    <div className="absolute -top-16 left-0 right-0 z-50 animate-bounce">
                        <div className="bg-indigo-600 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl border border-indigo-400 relative mx-2 text-center">
                            <span>✨ You can switch the Theme here!</span>
                            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-indigo-600 rotate-45 border-b border-r border-indigo-400"></div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onCloseTutorial(); }}
                                className="absolute -top-2 -right-2 bg-white text-indigo-600 rounded-full w-5 h-5 flex items-center justify-center shadow-sm border border-indigo-200"
                            >
                                &times;
                            </button>
                        </div>
                    </div>
                )}

                <h3 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                    Settings
                </h3>
                
                <div className="space-y-5">
                     {/* Theme Toggle Switch */}
                     <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Theme</span>
                        <div 
                            onClick={toggleTheme}
                            className={`w-12 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${settings.theme === 'dark' ? 'bg-indigo-600 border border-indigo-500' : 'bg-slate-300 border border-slate-300'}`}
                        >
                            <div className={`bg-white w-5 h-5 rounded-full shadow-md transform duration-300 ease-in-out flex items-center justify-center ${settings.theme === 'dark' ? 'translate-x-5' : 'translate-x-0'}`}>
                                {settings.theme === 'dark' ? (
                                    <span className="text-[10px]">🌙</span>
                                ) : (
                                    <span className="text-[10px]">☀️</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-2 block">Language</span>
                        <div className="relative">
                            <button 
                                onClick={() => setShowLanguageOptions(!showLanguageOptions)}
                                className="w-full flex items-center justify-between px-3 py-2.5 bg-white/60 dark:bg-slate-700/60 border border-white/60 dark:border-slate-600 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-600/90 transition-all"
                            >
                                <span className="flex items-center gap-2">
                                    {settings.language === 'roman_urdu' ? '🇵🇰 Roman Urdu' : '🇬🇧 English'}
                                </span>
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${showLanguageOptions ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {showLanguageOptions && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/50 dark:border-slate-600 rounded-lg shadow-xl overflow-hidden z-20 animate-blur-in">
                                    <button 
                                        onClick={() => setLanguage('english')}
                                        className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs transition-colors ${settings.language === 'english' ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                                    >
                                        <span>🇬🇧</span> English
                                    </button>
                                    <div className="h-px bg-slate-100 dark:bg-slate-700"></div>
                                    <button 
                                        onClick={() => setLanguage('roman_urdu')}
                                        className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs transition-colors ${settings.language === 'roman_urdu' ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                                    >
                                        <span>🇵🇰</span> Roman Urdu
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-2 block">Tone</span>
                        <div className="flex gap-1.5">
                            {['casual', 'normal', 'prof.'].map((t) => {
                                const fullTone = t === 'prof.' ? 'professional' : t;
                                return (
                                    <button
                                        key={t}
                                        onClick={() => setTone(fullTone as any)}
                                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold transition-all border ${
                                            settings.tone === fullTone 
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200 dark:shadow-none' 
                                            : 'bg-white/50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-white/60 dark:border-slate-600 hover:bg-white/80 dark:hover:bg-slate-600'
                                        }`}
                                    >
                                        {t.charAt(0).toUpperCase() + t.slice(1)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {isAdmin && (
                <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-md p-4 rounded-xl border border-white/50 dark:border-slate-700 shadow-sm mt-4">
                    <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3">Admin Knowledge</h3>
                    <input
                        type="text"
                        placeholder="Topic"
                        className="w-full px-3 py-2 mb-2 text-xs bg-white/50 dark:bg-slate-700/50 border border-white/50 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-500"
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                    />
                    <textarea
                        placeholder="Content..."
                        rows={2}
                        className="w-full px-3 py-2 mb-2 text-xs bg-white/50 dark:bg-slate-700/50 border border-white/50 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-500"
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                    />
                    
                    {/* NEW OPTIONAL FIELDS */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <input
                            type="text"
                            placeholder="Button Name (Opt)"
                            className="w-full px-3 py-2 text-xs bg-white/50 dark:bg-slate-700/50 border border-white/50 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-500"
                            value={newButtonName}
                            onChange={(e) => setNewButtonName(e.target.value)}
                        />
                         <input
                            type="text"
                            placeholder="URL (Opt)"
                            className="w-full px-3 py-2 text-xs bg-white/50 dark:bg-slate-700/50 border border-white/50 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white placeholder-slate-500"
                            value={newButtonUrl}
                            onChange={(e) => setNewButtonUrl(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleAddKB}
                        className="w-full py-2 bg-slate-800 dark:bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-slate-900 dark:hover:bg-indigo-700 shadow-md transition-all"
                    >
                        Add Data
                    </button>

                    {/* LIST OF EXISTING KNOWLEDGE ITEMS */}
                    <div className="mt-4 border-t border-slate-300/30 dark:border-slate-600/50 pt-3">
                        <h4 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 flex justify-between items-center">
                            <span>Existing Data</span>
                            <span className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">{knowledgeBase.length}</span>
                        </h4>
                        <div className="max-h-40 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                        {knowledgeBase.length === 0 ? (
                            <p className="text-[10px] text-center text-slate-400 italic">No data added yet.</p>
                        ) : (
                            knowledgeBase.map(item => (
                                <div key={item.id} className="p-2.5 bg-white/50 dark:bg-black/20 border border-white/30 dark:border-slate-700 rounded-lg text-xs relative group">
                                    <div className="font-bold text-indigo-700 dark:text-indigo-300 pr-4 truncate">{item.topic}</div>
                                    <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">{item.content}</div>
                                    {item.buttonName && (
                                        <div className="mt-1.5 flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-[9px] border border-indigo-200 dark:border-indigo-800">
                                                Btn: {item.buttonName}
                                            </span>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleDeleteKB(item.id)}
                                        className="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                        title="Delete"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            ))
                        )}
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="mt-auto pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
           <div className="flex items-center justify-between gap-2">
             <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shrink-0 shadow-md text-white font-bold text-xs ring-2 ring-white/50 dark:ring-slate-700">
                    {user?.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[100px]">{user?.name}</p>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate">Online</p>
                </div>
             </div>
             <button 
               onClick={onLogout}
               className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"
               title="Logout"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
             </button>
           </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
