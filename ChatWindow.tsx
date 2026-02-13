
import React, { useRef, useEffect } from 'react';
import { Message, User } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isThinking: boolean;
  onSendMessage: (text: string) => void;
  onRetry: (id: string) => void;
  onToggleSidebar: () => void;
  user: User | null;
  onLogout: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  messages, 
  isThinking, 
  onSendMessage, 
  onRetry,
  onToggleSidebar, 
  user,
  onLogout
}) => {
  const [input, setInput] = React.useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isThinking) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleQuickAction = (text: string) => {
    onSendMessage(text);
  };

  const handleContactSupport = () => {
    window.open("https://wa.me/923122152507?text=Hi%20I%20need%20your%20assistance", "_blank");
  };
  
  const handleDynamicButton = (url: string) => {
    window.open(url, "_blank");
  };

  const renderContent = (content: string) => {
    // 1. Check for Human Support Button
    const hasSupportButton = content.includes('[ACTION_SUPPORT_BUTTON]');
    let cleanContent = content.replace('[ACTION_SUPPORT_BUTTON]', '');
    
    // 2. Check for Dynamic Action Button [ACTION_BUTTON:Name|URL]
    const actionButtonRegex = /\[ACTION_BUTTON:(.*?)\|(.*?)\]/;
    const actionMatch = cleanContent.match(actionButtonRegex);
    let dynamicBtnName = '';
    let dynamicBtnUrl = '';
    
    if (actionMatch) {
        dynamicBtnName = actionMatch[1];
        dynamicBtnUrl = actionMatch[2];
        cleanContent = cleanContent.replace(actionButtonRegex, '');
    }

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = cleanContent.split(urlRegex);
    
    return (
      <div className="flex flex-col gap-3">
        <div className="whitespace-pre-wrap">
          {parts.map((part, i) => {
            if (part.match(urlRegex)) {
              return (
                <a 
                  key={i} 
                  href={part} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-indigo-600 dark:text-indigo-400 underline decoration-indigo-300 dark:decoration-indigo-700 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold transition-all break-all"
                >
                  {part}
                </a>
              );
            }
            return part;
          })}
        </div>
        
        {/* Render Human Support Button */}
        {hasSupportButton && (
          <button 
            onClick={handleContactSupport}
            className="group relative w-full mt-3 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl font-bold text-sm tracking-wide shadow-lg hover:shadow-emerald-500/40 transition-all duration-300 transform hover:-translate-y-0.5 active:scale-[0.98] overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
            {/* Shimmer Effect Layer */}
            <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer-effect bg-gradient-to-r from-transparent via-white/30 to-transparent z-20 pointer-events-none"></div>
            
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
            </svg>
            <span className="relative z-10">Contact Human Support</span>
          </button>
        )}

        {/* Render Dynamic Button */}
        {dynamicBtnName && dynamicBtnUrl && (
           <button 
            onClick={() => handleDynamicButton(dynamicBtnUrl)}
            className="group relative w-full mt-3 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-bold text-sm tracking-wide shadow-lg hover:shadow-indigo-500/40 transition-all duration-300 transform hover:-translate-y-0.5 active:scale-[0.98] overflow-hidden"
           >
            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
            {/* Shimmer Effect Layer */}
            <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer-effect bg-gradient-to-r from-transparent via-white/30 to-transparent z-20 pointer-events-none"></div>

            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className="relative z-10">{dynamicBtnName}</span>
           </button>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full relative transition-colors duration-300">
      
      {/* Floating Glass Header */}
      <header className="absolute top-0 left-0 right-0 h-20 px-6 flex items-center justify-between glass-panel z-30 transition-all shadow-sm">
          <div className="flex items-center">
              <button onClick={onToggleSidebar} className="mr-4 p-2.5 bg-white/40 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all md:hidden text-slate-700 dark:text-slate-200 border border-white/20">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h8m-8 6h16" /></svg>
              </button>
              <div className="flex items-center gap-4">
                <div className="relative group cursor-pointer">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                    <div className="relative w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden ring-2 ring-white/50 dark:ring-slate-600 shadow-md">
                        <img 
                        src="https://raw.githubusercontent.com/pakgraphicsedupk-cpu/agent-pic/673c0bfcb3b2a057f5ac966ec8fc101b85f039e0/yalcilpmgtuc0cyo7fee.webp" 
                        alt="Eddez" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                    </div>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">Eddez Assistant</h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-sm"></span>
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Online</span>
                    </div>
                </div>
              </div>
          </div>

          <div className="flex items-center gap-3">
              <button 
              onClick={onLogout}
              className="p-2.5 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900/30 rounded-xl transition-all md:hidden"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              </button>
          </div>
      </header>

      {/* Messages Area - Transparent to show liquid background */}
      <div className="flex-1 relative z-0 flex flex-col overflow-hidden">
          <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 md:px-8 pt-28 pb-40 custom-scrollbar scroll-smooth"
          >
              {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center p-6 animate-blur-in">
                  <div className="flex flex-col items-center text-center max-w-md mx-auto -mt-24 mb-10">
                     <div className="relative mb-6 group cursor-default">
                         <div className="absolute inset-0 bg-indigo-400 rounded-full blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
                         <div className="relative w-28 h-28 glass-panel rounded-full flex items-center justify-center overflow-hidden ring-4 ring-white/50 dark:ring-slate-700/50">
                           <img 
                             src="https://raw.githubusercontent.com/pakgraphicsedupk-cpu/agent-pic/673c0bfcb3b2a057f5ac966ec8fc101b85f039e0/yalcilpmgtuc0cyo7fee.webp" 
                             alt="Eddez" 
                             className="w-full h-full object-cover opacity-95"
                           />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 drop-shadow-sm">Hey {user?.name}! 👋</h3>
                    <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed max-w-xs">Ask me about fashion trends, sizing, or our latest collection!</p>
                  </div>

                  <div className="grid gap-3 w-full max-w-xs">
                      {["Track My Order", "Return Policy", "New Arrivals", "Size Guide"].map((action, i) => (
                          <button
                            key={i}
                            onClick={() => handleQuickAction(action)}
                            className="group relative w-full py-4 px-6 rounded-2xl bg-white/40 dark:bg-slate-800/40 hover:bg-white/70 dark:hover:bg-slate-700/60 border border-white/60 dark:border-slate-700 shadow-sm hover:shadow-md text-slate-700 dark:text-slate-200 font-semibold transition-all duration-300 flex items-center justify-between backdrop-blur-md"
                          >
                             <span>{action}</span>
                             <div className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity text-indigo-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                             </div>
                          </button>
                      ))}
                  </div>
              </div>
              )}

              {messages.map((msg) => (
              <div 
                  key={msg.id}
                  className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-6 ${msg.role === 'user' ? 'animate-slide-up' : 'animate-blur-in'}`}
              >
                  <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[70%]`}>
                    <div className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    
                        {/* Avatar */}
                        <div className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center shadow-sm border border-white/30 dark:border-slate-600 overflow-hidden ring-2 ring-white/20 dark:ring-slate-700 ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800'}`}>
                            {msg.role === 'user' ? (
                            <span className="text-xs font-bold">{user?.name.charAt(0)}</span>
                            ) : (
                            <img 
                                src="https://raw.githubusercontent.com/pakgraphicsedupk-cpu/agent-pic/673c0bfcb3b2a057f5ac966ec8fc101b85f039e0/yalcilpmgtuc0cyo7fee.webp" 
                                alt="Eddez" 
                                className="w-full h-full object-cover"
                            />
                            )}
                        </div>
                        
                        {/* Premium Glass Bubble */}
                        <div 
                            className={`p-4 px-5 rounded-[1.2rem] text-[15px] leading-relaxed shadow-sm transition-all ${
                            msg.role === 'user' 
                                ? 'bg-indigo-600 text-white rounded-tr-sm shadow-indigo-500/20 shadow-lg' 
                                : 'glass-panel text-slate-800 dark:text-slate-100 rounded-tl-sm'
                            } ${msg.status === 'sending' ? 'opacity-70' : 'opacity-100'}`}
                        >
                            <div className={msg.role === 'user' ? 'text-white/95 font-normal' : 'text-slate-700 dark:text-slate-200 font-medium'}>
                                {msg.role === 'user' ? msg.content : renderContent(msg.content)}
                            </div>
                            <div className="flex items-center justify-end gap-1.5 mt-1.5">
                                <span className={`text-[10px] font-bold tracking-wide opacity-60 ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-500'}`}>
                                    {msg.timestamp.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                                </span>
                                {msg.role === 'user' && msg.status === 'sending' && (
                                    <svg className="animate-spin h-3 w-3 text-indigo-200" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {/* Retry Button */}
                    {msg.status === 'error' && (
                        <button 
                            onClick={() => onRetry(msg.id)}
                            className="mt-2 mr-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors animate-fade-in self-end"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                            </svg>
                            Tap to Try Again
                        </button>
                    )}
                  </div>
              </div>
              ))}

              {isThinking && (
              <div className="flex justify-start w-full mb-6 animate-blur-in">
                  <div className="flex max-w-[70%] gap-4 items-center">
                    <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center border border-white/30 dark:border-slate-600 overflow-hidden ring-2 ring-white/20 dark:ring-slate-700">
                        <img 
                          src="https://raw.githubusercontent.com/pakgraphicsedupk-cpu/agent-pic/673c0bfcb3b2a057f5ac966ec8fc101b85f039e0/yalcilpmgtuc0cyo7fee.webp" 
                          alt="Eddez" 
                          className="w-full h-full object-cover animate-pulse"
                        />
                    </div>
                    <div className="glass-panel px-5 py-4 rounded-[1.5rem] rounded-tl-sm flex gap-2 items-center shadow-sm">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></div>
                        <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-300"></div>
                    </div>
                  </div>
              </div>
              )}
          </div>
          
          {/* THE REQUESTED FADE EFFECT AT THE BOTTOM OF CHAT LIST (HEIGHT INCREASED) */}
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-slate-50 dark:from-slate-950 via-slate-50/80 dark:via-slate-950/80 to-transparent pointer-events-none z-10"></div>
      </div>

      {/* FLOATING LIQUID CAPSULE INPUT */}
      <footer className="absolute bottom-0 left-0 right-0 p-4 pb-6 md:p-6 bg-transparent shrink-0 z-30">
          <div className="max-w-4xl mx-auto">
              <div className="relative group w-full">
                  {/* Glowing Aura Effect */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 dark:from-indigo-600 dark:via-purple-600 dark:to-pink-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-500 animate-gradient-x"></div>
                  
                  <form 
                      onSubmit={handleSubmit} 
                      className="relative flex items-center gap-2 p-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-2xl border border-white/80 dark:border-slate-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] rounded-[2.5rem] transition-all hover:bg-white/80 dark:hover:bg-slate-800/80 focus-within:ring-2 focus-within:ring-indigo-200 dark:focus-within:ring-indigo-700"
                  >
                      <input
                          type="text"
                          placeholder="Type your message..."
                          className="flex-1 bg-transparent text-slate-800 dark:text-white text-[15px] md:text-base py-3 px-5 rounded-full focus:outline-none placeholder-slate-500 dark:placeholder-slate-400 font-medium"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          disabled={isThinking}
                      />
                      
                      <button
                          type="submit"
                          disabled={isThinking || !input.trim()}
                          className={`p-3 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                          isThinking || !input.trim() 
                              ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed' 
                              : 'bg-gradient-to-tr from-slate-900 to-slate-800 dark:from-indigo-600 dark:to-purple-600 text-white hover:scale-105 active:scale-95 hover:shadow-lg'
                          }`}
                      >
                          {isThinking ? (
                              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                          ) : (
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                              </svg>
                          )}
                      </button>
                  </form>
              </div>
              <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium opacity-80 tracking-wide">
                 Powered By <span className="text-indigo-600 dark:text-indigo-400 font-bold">Eddez Intelligence</span>
              </p>
          </div>
      </footer>
    </div>
  );
};

export default ChatWindow;
