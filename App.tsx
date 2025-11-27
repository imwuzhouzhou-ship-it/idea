import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AppView, Coach, Poem, CoachMode, AssessmentResult } from './types';
import { COACHES, MOCK_POEMS } from './constants';
import * as Lucide from 'lucide-react';
import { gradePerformance, generateStoryQuestion } from './services/geminiService';

// --- Components ---

// 1. Onboarding Component
const Onboarding = ({ onComplete }: { onComplete: (coach: Coach, name: string) => void }) => {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);

  const handleNext = () => {
    if (step === 0 && name) setStep(1);
    else if (step === 1 && selectedCoach) onComplete(selectedCoach, name);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF6] flex flex-col p-6 items-center justify-between safe-area-bottom">
      <div className="w-full flex-1 flex flex-col items-center justify-center">
        {step === 0 ? (
          <div className="flex flex-col items-center animate-fade-in">
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Welcome! 👋</h1>
            <p className="text-slate-500 mb-8">Let's get to know you.</p>
            <div className="w-32 h-32 bg-yellow-200 rounded-full mb-6 flex items-center justify-center text-4xl shadow-inner">
               🧑‍🎓
            </div>
            <label className="text-sm font-bold text-slate-400 mb-2 w-full text-center">WHAT'S YOUR NAME?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="text-center text-2xl font-bold bg-transparent border-b-2 border-slate-200 focus:border-yellow-400 outline-none pb-2 w-full max-w-xs placeholder-slate-200"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center w-full animate-fade-in">
             <h1 className="text-2xl font-bold text-slate-800 mb-2">Pick a Coach 🤖</h1>
             <p className="text-slate-500 mb-8">Who do you want to learn with?</p>
             <div className="w-full space-y-4">
               {COACHES.map(coach => (
                 <button
                   key={coach.id}
                   onClick={() => setSelectedCoach(coach)}
                   className={`w-full p-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-200 ${selectedCoach?.id === coach.id ? 'border-yellow-400 bg-yellow-50 shadow-md transform scale-[1.02]' : 'border-transparent bg-white shadow-sm'}`}
                 >
                   <img src={coach.avatar} alt={coach.name} className="w-12 h-12 rounded-full bg-slate-100" />
                   <div className="text-left flex-1">
                     <h3 className="font-bold text-slate-800">{coach.name}</h3>
                     <p className="text-xs text-slate-500">{coach.personality}</p>
                   </div>
                   {selectedCoach?.id === coach.id && <Lucide.CheckCircle2 className="text-green-500" />}
                 </button>
               ))}
             </div>
          </div>
        )}
      </div>
      <button
        onClick={handleNext}
        disabled={step === 0 ? !name : !selectedCoach}
        className="w-full py-4 rounded-2xl bg-[#FFD768] font-bold text-slate-800 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#FFCE4B] active:scale-95 transition-all"
      >
        {step === 0 ? 'Next' : 'Start Learning! 🚀'}
      </button>
    </div>
  );
};

// 2. Dashboard Component
const Dashboard = ({ 
  user, 
  onSelectPoem, 
  poems 
}: { 
  user: { name: string, coach: Coach }, 
  onSelectPoem: (p: Poem) => void,
  poems: Poem[]
}) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <div className="bg-[#FFFDF6] p-6 pb-4 rounded-b-3xl shadow-sm sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">Hi {user.name}!</h1>
            <p className="text-xs text-slate-400 font-semibold">Ready to learn today?</p>
          </div>
          <div className="relative">
             <img src={user.coach.avatar} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
             <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
        </div>
        <div className="relative mb-4">
          <Lucide.Search className="absolute left-4 top-3.5 text-slate-300 w-5 h-5" />
          <input 
            placeholder="Search poems..." 
            className="w-full bg-slate-50 rounded-2xl py-3 pl-12 pr-4 text-sm font-semibold text-slate-600 outline-none focus:ring-2 focus:ring-yellow-200" 
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['All', 'To Learn', 'Review', 'Mastered'].map((tab, i) => (
             <button key={tab} className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${i === 0 ? 'bg-slate-800 text-white' : 'bg-white text-slate-500 border border-slate-100'}`}>
               {tab} {i === 1 && <span className="ml-1 bg-yellow-200 text-yellow-800 px-1 rounded-sm text-[10px]">2</span>}
             </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {poems.map(poem => (
          <div 
            key={poem.id} 
            onClick={() => onSelectPoem(poem)}
            className="bg-white p-5 rounded-2xl shadow-sm border border-slate-50 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg text-slate-800">{poem.title}</h3>
              <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-md uppercase">{poem.tags[0]}</span>
            </div>
            <p className="text-xs text-slate-400 italic mb-4 line-clamp-2">
              "{poem.translation}"
            </p>
            <div className="flex justify-between items-center bg-slate-50 rounded-xl p-3">
               {[
                 { k: 'fill', i: Lucide.Edit3 }, 
                 { k: 'puzzle', i: Lucide.Puzzle }, 
                 { k: 'story', i: Lucide.BookOpen }, 
                 { k: 'relay', i: Lucide.Mic2 }, 
                 { k: 'master', i: Lucide.Trophy }
                ].map((badge) => {
                 const isUnlocked = poem.badges[badge.k as keyof typeof poem.badges];
                 const Icon = badge.i;
                 return (
                   <div key={badge.k} className={`w-8 h-8 rounded-full flex items-center justify-center ${isUnlocked ? 'bg-yellow-100 text-yellow-600' : 'bg-slate-100 text-slate-300'}`}>
                     <Icon size={14} />
                   </div>
                 )
               })}
            </div>
          </div>
        ))}
      </div>
      
      <div className="fixed bottom-6 left-0 right-0 flex justify-center pointer-events-none">
        <button className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center text-white shadow-lg pointer-events-auto hover:bg-slate-700 active:scale-90 transition-all">
          <Lucide.Plus size={24} />
        </button>
      </div>
    </div>
  );
};

// 3. Poem Detail Component
const PoemDetail = ({ poem, onBack, onStartMode }: { poem: Poem, onBack: () => void, onStartMode: (mode: CoachMode) => void }) => {
  return (
    <div className="min-h-screen bg-[#FFFDF6] flex flex-col">
      <div className="p-6 flex items-center justify-between">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl border border-slate-100 flex items-center justify-center text-slate-600">
          <Lucide.ChevronLeft size={20} />
        </button>
        <span className="font-bold text-slate-800">Learning Plan</span>
        <div className="w-10" />
      </div>

      <div className="px-6 pb-6 text-center">
        <div className="w-24 h-24 bg-yellow-100 rounded-full mx-auto mb-4 flex items-center justify-center border-4 border-white shadow-sm overflow-hidden">
           <img src={`https://picsum.photos/seed/${poem.id}/200`} className="w-full h-full object-cover opacity-80" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-800">{poem.title}</h1>
        <p className="text-slate-500 font-medium">{poem.author}</p>
        <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-50 text-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 opacity-50"></div>
           {poem.content.map((line, idx) => (
             <p key={idx} className="text-lg font-serif text-slate-700 leading-loose">{line}</p>
           ))}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-t-[32px] shadow-[0_-4px_20px_rgba(0,0,0,0.02)] p-6 space-y-4">
        <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-2">Coach Modes</h3>
        
        <button onClick={() => onStartMode(CoachMode.STORY)} className="w-full p-4 rounded-2xl bg-[#FFFDF6] border-2 border-slate-100 flex items-center gap-4 hover:border-yellow-200 transition-colors group">
          <div className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Lucide.BookOpen size={20} />
          </div>
          <div className="text-left flex-1">
            <h4 className="font-bold text-slate-800">Story Mode</h4>
            <p className="text-xs text-slate-400">Understand the meaning</p>
          </div>
          <Lucide.ChevronRight className="text-slate-300" />
        </button>

        <button onClick={() => onStartMode(CoachMode.RELAY)} className="w-full p-4 rounded-2xl bg-[#FFFDF6] border-2 border-slate-100 flex items-center gap-4 hover:border-blue-200 transition-colors group">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Lucide.Repeat size={20} />
          </div>
          <div className="text-left flex-1">
            <h4 className="font-bold text-slate-800">Relay Battle</h4>
            <p className="text-xs text-slate-400">Practice line by line</p>
          </div>
          <Lucide.ChevronRight className="text-slate-300" />
        </button>

        <button onClick={() => onStartMode(CoachMode.STAGE)} className="w-full p-4 rounded-2xl bg-slate-800 flex items-center gap-4 shadow-lg shadow-slate-200 group">
          <div className="w-12 h-12 rounded-full bg-slate-700 text-yellow-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Lucide.Mic2 size={20} />
          </div>
          <div className="text-left flex-1">
            <h4 className="font-bold text-white">Stage Performance</h4>
            <p className="text-xs text-slate-400">Get your final score!</p>
          </div>
          <Lucide.Play className="text-white fill-white" size={16} />
        </button>
      </div>
    </div>
  );
};

// 4. Coach Session (The Core)
const CoachSession = ({ 
  mode, 
  poem, 
  coach,
  onBack,
  onComplete 
}: { 
  mode: CoachMode, 
  poem: Poem, 
  coach: Coach,
  onBack: () => void,
  onComplete: (result: AssessmentResult) => void
}) => {
  const [chatHistory, setChatHistory] = useState<{role: 'ai'|'user', text: string}[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [stageProgress, setStageProgress] = useState(0); // 0: Ready, 1: Recording, 2: Processing
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [aiQuestion, setAiQuestion] = useState<string>('');
  
  // Ref for auto-scrolling chat
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial Coach Interaction based on mode
    if (mode === CoachMode.STORY) {
      generateStoryQuestion(poem).then(res => {
        setAiQuestion(res.question);
        setChatHistory([{ role: 'ai', text: `Let's visualize! ${res.question}` }]);
      });
    } else if (mode === CoachMode.RELAY) {
      setChatHistory([{ role: 'ai', text: `I'll start! ${poem.content[0]}` }]);
      setCurrentLineIndex(0);
    }
  }, [mode, poem]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleMicClick = () => {
    if (mode === CoachMode.STAGE) {
      if (stageProgress === 0) {
        setStageProgress(1); // Start Recording
      } else if (stageProgress === 1) {
        setStageProgress(2); // Stop & Process
        // Simulate processing delay then grade
        setTimeout(async () => {
           const result = await gradePerformance(poem);
           onComplete(result);
        }, 2000);
      }
      return;
    }

    // Toggle recording for other modes (Simulation)
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Simulate "Listening" state
      setTimeout(() => {
        setIsRecording(false);
        handleUserResponse("Simulated Voice Input"); 
      }, 1500);
    }
  };

  const handleUserResponse = (text: string) => {
    const newHistory = [...chatHistory, { role: 'user' as const, text: "I think it looks calm and bright." }]; // Mock user text
    
    if (mode === CoachMode.RELAY) {
       // Logic for relay: User finishes line, AI does next
       const nextIndex = currentLineIndex + 1;
       const nextLine = poem.content[nextIndex + 1];
       
       newHistory[newHistory.length - 1].text = poem.content[currentLineIndex + 1] || "(Recited correctly)"; // Mock correct recitation
       
       setChatHistory(newHistory);
       
       if (nextIndex + 1 < poem.content.length) {
         setTimeout(() => {
           setChatHistory(prev => [...prev, { role: 'ai', text: nextLine }]);
           setCurrentLineIndex(nextIndex + 1);
         }, 800);
       } else {
         setTimeout(() => {
            setChatHistory(prev => [...prev, { role: 'ai', text: "Fantastic! We finished the poem together! 🎉" }]);
         }, 800);
       }
    } else {
       // Story mode logic
       setChatHistory([...newHistory, { role: 'ai', text: "That's a great imagination! The poet mentions 'frost', which makes it feel cold too." }]);
    }
  };

  // --- Views for Different Modes ---

  // STORY MODE VIEW
  if (mode === CoachMode.STORY) {
    return (
      <div className="min-h-screen bg-white flex flex-col relative">
        <div className="absolute top-0 w-full p-4 flex justify-between z-10">
          <button onClick={onBack} className="w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-sm">
            <Lucide.ArrowLeft size={20} />
          </button>
          <div className="px-4 py-2 bg-white/80 backdrop-blur rounded-full font-bold text-xs">Story Mode</div>
          <div className="w-10" />
        </div>
        
        {/* Immersive Image */}
        <div className="h-[50vh] w-full bg-slate-100">
          <img src={`https://picsum.photos/seed/${poem.id}/600/800`} className="w-full h-full object-cover" />
        </div>

        {/* Coach Interaction Area */}
        <div className="flex-1 -mt-6 bg-[#FFFDF6] rounded-t-[32px] p-6 relative flex flex-col">
           <div className="absolute -top-8 left-6">
             <img src={coach.avatar} className="w-16 h-16 rounded-full border-4 border-white bg-white shadow-md" />
           </div>
           
           <div className="mt-8 flex-1 overflow-y-auto no-scrollbar space-y-4">
             {chatHistory.map((msg, idx) => (
               <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-sm'}`}>
                    {msg.text}
                  </div>
               </div>
             ))}
             <div ref={chatEndRef} />
           </div>

           {/* Controls */}
           <div className="mt-4 flex items-center gap-4">
             <button className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
               <Lucide.Lightbulb size={20} />
             </button>
             <button 
               onClick={handleMicClick}
               className={`flex-1 py-4 rounded-2xl font-bold text-white transition-all flex items-center justify-center gap-2 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-800'}`}
             >
               {isRecording ? <><Lucide.MicOff size={18}/> Listening...</> : <><Lucide.Mic size={18}/> Hold to Speak</>}
             </button>
           </div>
        </div>
      </div>
    );
  }

  // RELAY MODE VIEW
  if (mode === CoachMode.RELAY) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
        <div className="bg-white p-4 shadow-sm z-10 flex justify-between items-center">
           <button onClick={onBack}><Lucide.ArrowLeft size={20} /></button>
           <div className="text-center">
             <h2 className="font-bold text-slate-800">Relay Battle</h2>
             <p className="text-[10px] text-slate-400">Turn {currentLineIndex + 1}/{poem.content.length}</p>
           </div>
           <button><Lucide.Info size={20} className="text-slate-300" /></button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-6">
           {chatHistory.map((msg, idx) => (
             <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
               <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'ai' ? 'bg-white' : 'bg-slate-200'}`}>
                 {msg.role === 'ai' ? <img src={coach.avatar} className="w-full h-full rounded-full" /> : <Lucide.User size={20} className="text-slate-500"/>}
               </div>
               <div className={`p-4 rounded-2xl max-w-[75%] text-lg font-medium shadow-sm ${msg.role === 'ai' ? 'bg-white text-slate-800 rounded-tl-none' : 'bg-blue-600 text-white rounded-tr-none'}`}>
                 {msg.text}
               </div>
             </div>
           ))}
           <div ref={chatEndRef} />
        </div>

        <div className="p-6 bg-white border-t border-slate-100">
           <div className="text-center mb-4 text-xs text-slate-400 font-bold tracking-widest uppercase">
              {currentLineIndex % 2 !== 0 ? "Your Turn" : "Coach's Turn"}
           </div>
           <button 
             onClick={handleMicClick}
             disabled={currentLineIndex % 2 === 0} // Disabled when it's AI turn
             className="w-full py-5 rounded-3xl bg-yellow-400 font-extrabold text-yellow-950 shadow-lg shadow-yellow-200 active:scale-95 transition-all disabled:opacity-50 disabled:shadow-none"
           >
             {isRecording ? "Listening..." : "Tap to Answer"}
           </button>
        </div>
      </div>
    )
  }

  // STAGE MODE VIEW (Dark)
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-between text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950 opacity-80 pointer-events-none" />
      
      {/* Top Bar */}
      <div className="w-full p-6 flex justify-between items-center z-10">
        <button onClick={onBack} className="w-10 h-10 bg-white/10 backdrop-blur rounded-full flex items-center justify-center">
          <Lucide.X size={20} />
        </button>
        <div className="px-4 py-1 bg-white/10 rounded-full text-xs font-bold tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          ON AIR
        </div>
        <div className="w-10" />
      </div>

      {/* Center Content */}
      <div className="z-10 text-center px-8">
        {stageProgress === 2 ? (
          <div className="animate-pulse flex flex-col items-center">
            <Lucide.Sparkles className="text-yellow-400 mb-4 w-12 h-12" />
            <h2 className="text-2xl font-bold">Grading Performance...</h2>
            <p className="text-slate-400 mt-2">Coach {coach.name} is writing notes.</p>
          </div>
        ) : (
          <>
            <Lucide.Mic className="mx-auto text-slate-700 w-24 h-24 mb-8 opacity-20" />
            <h2 className="text-3xl font-serif leading-relaxed opacity-50 blur-[1px] select-none">
              {poem.content[0]}<br/>
              {poem.content[1]}<br/>
              ...
            </h2>
            <p className="mt-8 text-slate-400 text-sm font-bold tracking-widest uppercase">Recite the whole poem</p>
          </>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="w-full p-10 flex justify-center z-10 pb-16">
        <button 
          onClick={handleMicClick}
          disabled={stageProgress === 2}
          className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all duration-300 ${stageProgress === 1 ? 'border-red-500 bg-red-500/20 scale-110' : 'border-yellow-400 bg-yellow-400 text-yellow-900 hover:scale-105'}`}
        >
          {stageProgress === 1 ? <div className="w-8 h-8 bg-red-500 rounded-sm" /> : <Lucide.Mic size={32} />}
        </button>
      </div>
    </div>
  );
};

// 5. Result Component
const ResultCard = ({ result, onHome, onRetry }: { result: AssessmentResult, onHome: () => void, onRetry: () => void }) => {
  return (
    <div className="min-h-screen bg-[#FFFDF6] flex flex-col p-6 items-center justify-center">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 border border-slate-100 relative overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
        
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center mb-4 relative">
             <Lucide.Trophy size={40} className="text-yellow-500" />
             <div className="absolute -right-2 -bottom-2 bg-slate-800 text-white text-xs font-bold px-2 py-1 rounded-lg">
               Master
             </div>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800">Stage Master!</h1>
          <div className="flex items-baseline gap-1 mt-2">
             <span className="text-slate-400 text-xs font-bold uppercase">Total Score</span>
             <span className="text-4xl font-extrabold text-blue-600">{result.finalScore}</span>
          </div>
        </div>

        {/* Director Note */}
        <div className="bg-slate-50 p-4 rounded-2xl mb-6 relative">
          <Lucide.Quote className="absolute top-2 left-2 text-slate-200 w-6 h-6" />
          <p className="text-center text-slate-600 font-serif italic relative z-10 pt-2">"{result.directorNote}"</p>
        </div>

        {/* Detailed Metrics */}
        <div className="space-y-4 mb-8">
           <div className="flex justify-between items-center text-sm">
             <span className="text-slate-500 font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-400"/> Accuracy</span>
             <span className="font-bold text-slate-800">{result.accuracy}%</span>
           </div>
           <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-green-400 rounded-full" style={{ width: `${result.accuracy}%` }} />
           </div>

           <div className="flex justify-between items-center text-sm mt-2">
             <span className="text-slate-500 font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-pink-400"/> Emotion</span>
             <span className="font-bold text-slate-800">{result.emotion}%</span>
           </div>
           <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-pink-400 rounded-full" style={{ width: `${result.emotion}%` }} />
           </div>
        </div>

        {/* Buttons */}
        <button onClick={onHome} className="w-full py-4 bg-yellow-400 rounded-2xl font-bold text-slate-900 shadow-sm mb-3 active:scale-95 transition-transform">
          Claim Reward & Finish
        </button>
        <button onClick={onRetry} className="w-full py-3 text-slate-400 text-sm font-bold hover:text-slate-600">
          Try Again
        </button>

      </div>
    </div>
  )
}

// --- Main App Container ---

const App = () => {
  const [view, setView] = useState<AppView>(AppView.ONBOARDING);
  const [user, setUser] = useState<{name: string, coach: Coach} | null>(null);
  const [currentPoem, setCurrentPoem] = useState<Poem | null>(null);
  const [coachMode, setCoachMode] = useState<CoachMode>(CoachMode.STORY);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const handleOnboardingComplete = (coach: Coach, name: string) => {
    setUser({ coach, name });
    setView(AppView.DASHBOARD);
  };

  const handleSelectPoem = (poem: Poem) => {
    setCurrentPoem(poem);
    setView(AppView.POEM_DETAIL);
  };

  const handleStartMode = (mode: CoachMode) => {
    setCoachMode(mode);
    setView(AppView.COACH_SESSION);
  };

  const handleSessionComplete = (res: AssessmentResult) => {
    setResult(res);
    setView(AppView.RESULT);
  };

  return (
    <div className="antialiased text-slate-800 font-sans">
      {view === AppView.ONBOARDING && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}
      {view === AppView.DASHBOARD && user && (
        <Dashboard user={user} poems={MOCK_POEMS} onSelectPoem={handleSelectPoem} />
      )}
      {view === AppView.POEM_DETAIL && currentPoem && (
        <PoemDetail 
          poem={currentPoem} 
          onBack={() => setView(AppView.DASHBOARD)} 
          onStartMode={handleStartMode}
        />
      )}
      {view === AppView.COACH_SESSION && currentPoem && user && (
        <CoachSession 
          mode={coachMode} 
          poem={currentPoem} 
          coach={user.coach}
          onBack={() => setView(AppView.POEM_DETAIL)}
          onComplete={handleSessionComplete}
        />
      )}
      {view === AppView.RESULT && result && (
        <ResultCard 
          result={result} 
          onHome={() => setView(AppView.DASHBOARD)} 
          onRetry={() => setView(AppView.COACH_SESSION)} 
        />
      )}
    </div>
  );
};

// --- Entry Point ---

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Root not found");

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

export default App;
