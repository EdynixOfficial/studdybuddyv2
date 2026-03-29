import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Timer as TimerIcon, 
  Settings,
  Bell,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Pomodoro() {
  const [mode, setMode] = useState<'work' | 'short' | 'long'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessions, setSessions] = useState(0);

  const settings = {
    work: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  };

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (mode === 'work') {
        setSessions(s => s + 1);
        setMode(sessions % 3 === 0 && sessions !== 0 ? 'long' : 'short');
      } else {
        setMode('work');
      }
      // Play sound or notification
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, sessions]);

  useEffect(() => {
    setTimeLeft(settings[mode]);
    setIsActive(false);
  }, [mode]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = (1 - timeLeft / settings[mode]) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Focus Timer</h1>
        <p className="text-white/40 font-medium">Use the Pomodoro technique to stay productive</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
        {/* Timer Display */}
        <div className="lg:col-span-2 flex flex-col items-center">
          <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center">
            {/* Progress Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="48%"
                className="stroke-white/5 fill-none"
                strokeWidth="8"
              />
              <motion.circle
                cx="50%"
                cy="50%"
                r="48%"
                className={cn(
                  "fill-none transition-colors duration-500",
                  mode === 'work' ? "stroke-cyan-500" : "stroke-green-400"
                )}
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: progress / 100 }}
                transition={{ duration: 0.5 }}
              />
            </svg>

            {/* Inner Content */}
            <div className="relative z-10 text-center">
              <motion.span 
                key={timeLeft}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-8xl md:text-9xl font-black tracking-tighter block"
              >
                {formatTime(timeLeft)}
              </motion.span>
              <span className={cn(
                "text-sm font-bold uppercase tracking-[0.3em] block mt-2",
                mode === 'work' ? "text-cyan-400" : "text-green-400"
              )}>
                {mode === 'work' ? 'Focus Session' : 'Break Time'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-6 mt-12">
            <button 
              onClick={() => setTimeLeft(settings[mode])}
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/40 hover:text-white"
            >
              <RotateCcw className="w-6 h-6" />
            </button>
            <button 
              onClick={() => setIsActive(!isActive)}
              className={cn(
                "w-24 h-24 rounded-[2rem] flex items-center justify-center transition-all duration-300 shadow-2xl",
                isActive 
                  ? "bg-white/10 text-white border border-white/20" 
                  : "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/20"
              )}
            >
              {isActive ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 ml-1" />}
            </button>
            <button className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/40 hover:text-white">
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 p-1 rounded-2xl flex">
            {[
              { id: 'work', label: 'Work', icon: TimerIcon },
              { id: 'short', label: 'Short', icon: Coffee },
              { id: 'long', label: 'Long', icon: Coffee },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all",
                  mode === m.id ? "bg-white/10 text-white" : "text-white/40 hover:text-white/60"
                )}
              >
                <m.icon className="w-4 h-4" />
                {m.label}
              </button>
            ))}
          </div>

          <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Daily Progress</h3>
              <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full">{sessions} Sessions</span>
            </div>

            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center border",
                    sessions >= i ? "bg-green-400/10 border-green-400/20 text-green-400" : "bg-white/5 border-white/10 text-white/10"
                  )}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className={cn("text-sm font-medium", sessions >= i ? "text-white" : "text-white/20")}>Session {i}</span>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-white/10">
              <div className="flex items-center gap-3 p-4 bg-cyan-500/10 rounded-2xl border border-cyan-500/20">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <p className="text-xs text-cyan-400 font-bold leading-relaxed">
                  "Focus on one thing at a time. Multi-tasking is the enemy of deep work."
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
