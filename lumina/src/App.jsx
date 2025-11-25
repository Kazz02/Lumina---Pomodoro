import { useState, useEffect, useRef } from 'react';
import TimerRing from './TimerRing';

const MODES = {
  focus: { label: 'Focus', time: 25 * 60, color: 'text-cyan-400' },
  shortBreak: { label: 'Short Break', time: 5 * 60, color: 'text-teal-400' },
  longBreak: { label: 'Long Break', time: 15 * 60, color: 'text-blue-400' },
  deepWork: { label: 'Deep Work', time: 50 * 60, color: 'text-purple-400' },
  powerNap: { label: 'Power Nap', time: 20 * 60, color: 'text-pink-400' },
};

function App() {
  const [mode, setMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(MODES.focus.time);
  const [isActive, setIsActive] = useState(false);
  const [task, setTask] = useState('');
  
  // References allow us to clear intervals cleanly
  const timerRef = useRef(null);

  // Sound Effect using Web Audio API
  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'sawtooth'; // More synth-like sound
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime); 
      oscillator.frequency.linearRampToValueAtTime(880, audioContext.currentTime + 0.1);
      oscillator.frequency.linearRampToValueAtTime(440, audioContext.currentTime + 0.3);

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  // Request Notification Permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Update Title
  useEffect(() => {
    const taskLabel = task ? ` - ${task}` : '';
    document.title = `${formatTime(timeLeft)} - ${MODES[mode].label}${taskLabel} | Lumina`;
  }, [timeLeft, mode, task]);

  // 1. Timer Logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      clearInterval(timerRef.current);
      
      // Play sound and show notification
      playNotificationSound();
      if (Notification.permission === "granted") {
        new Notification("Time's up!", {
          body: `${MODES[mode].label} has completed.`,
          icon: '/vite.svg' // Optional: use a valid icon path if available
        });
      }
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft, mode]);

  // 2. Format Time (MM:SS)
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 3. Calculate Ring Progress %
  const progress = (timeLeft / MODES[mode].time) * 100;

  // 4. Handlers
  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODES[mode].time);
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(MODES[newMode].time);
  };

  return (
    // BACKGROUND LAYER
    <div className="relative min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden font-mono">
      
      {/* Grid Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none"></div>

      {/* Ambient Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-fuchsia-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-blob"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-20 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-blob animation-delay-4000"></div>

      {/* GLASS CARD */}
      <div className="relative z-10 bg-black/40 backdrop-blur-xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-[40px] p-10 w-[450px] flex flex-col items-center ring-1 ring-white/5">
        
        {/* Header */}
        <div className="mb-8 text-center w-full">
          <h2 className="text-cyan-400 text-xs font-bold tracking-[0.3em] uppercase mb-3 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">Current Mission</h2>
          <input 
            type="text" 
            placeholder="ENTER OBJECTIVE..." 
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="bg-transparent text-center text-white text-xl outline-none placeholder:text-white/20 w-full font-bold tracking-wider uppercase border-b border-white/10 focus:border-cyan-400/50 transition-colors pb-2"
          />
        </div>

        {/* The Timer Visualization */}
        <div className="mb-10 scale-110">
          <TimerRing 
            radius={120} 
            stroke={6} 
            progress={progress} 
            timeString={formatTime(timeLeft)} 
          />
        </div>

        {/* Controls Row */}
        <div className="flex items-center gap-6 mb-8">
          {/* Toggle Button */}
          <button 
            onClick={toggleTimer}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-fuchsia-600 to-purple-700 border border-white/20 flex items-center justify-center hover:scale-105 transition-all active:scale-95 group shadow-[0_0_20px_rgba(192,38,211,0.4)] hover:shadow-[0_0_30px_rgba(192,38,211,0.6)]"
          >
            {isActive ? (
              <svg className="w-6 h-6 text-white fill-white" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
            ) : (
              <svg className="w-6 h-6 text-white fill-white ml-1" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"></path></svg>
            )}
          </button>

          {/* Reset Button */}
          <button 
            onClick={resetTimer}
            className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all hover:text-cyan-400"
          >
             <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap justify-center gap-2 bg-black/40 p-2 rounded-xl backdrop-blur-sm border border-white/5 w-full">
          {Object.keys(MODES).map((key) => (
            <button
              key={key}
              onClick={() => changeMode(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                mode === key 
                  ? 'bg-cyan-500/20 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.2)] border border-cyan-500/30' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;
