import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { GraduationCap, BookOpen, Clock, Calendar, ArrowRight, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface OnboardingProps {
  user: any;
  onComplete: () => void;
}

export default function Onboarding({ user, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<UserProfile>>({
    board: 'CBSE',
    class: '10',
    studyHours: 4,
    wakeTime: '06:00',
    sleepTime: '22:00',
    examFrequency: 'weekly',
    busyDays: [],
    busyTimes: []
  });

  const updateData = (updates: Partial<UserProfile>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const handleComplete = async () => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...data,
        onboarded: true
      });
      onComplete();
    } catch (err) {
      console.error(err);
    }
  };

  const steps = [
    { title: 'School Info', icon: GraduationCap },
    { title: 'Study Goals', icon: BookOpen },
    { title: 'Daily Routine', icon: Clock },
    { title: 'Preferences', icon: Calendar }
  ];

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-cyan-500/10 blur-[150px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl relative z-10"
      >
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl">
          {/* Progress Bar */}
          <div className="flex justify-between mb-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2 z-0" />
            <motion.div 
              className="absolute top-1/2 left-0 h-0.5 bg-cyan-500 -translate-y-1/2 z-0"
              initial={{ width: '0%' }}
              animate={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
            />
            {steps.map((s, i) => {
              const Icon = s.icon;
              const isActive = step >= i + 1;
              return (
                <div key={i} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 border",
                    isActive ? "bg-cyan-500 border-cyan-400 text-white shadow-lg shadow-cyan-500/20" : "bg-white/5 border-white/10 text-white/20"
                  )}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className={cn("text-[10px] font-bold uppercase tracking-widest", isActive ? "text-cyan-400" : "text-white/20")}>
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="min-h-[300px]">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2">School Details</h2>
                  <p className="text-white/40">Tell us about your academic background</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Board</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['ICSE', 'CBSE'].map(b => (
                        <button
                          key={b}
                          onClick={() => updateData({ board: b as any })}
                          className={cn(
                            "py-4 rounded-2xl border transition-all duration-200 font-bold",
                            data.board === b ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                          )}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Class / Grade</label>
                    <select
                      value={data.class}
                      onChange={(e) => updateData({ class: e.target.value as any })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 appearance-none"
                    >
                      {['6', '7', '8', '9', '10', '11', '12'].map(c => (
                        <option key={c} value={c} className="bg-[#1a1a1a]">Grade {c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2">Study Goals</h2>
                  <p className="text-white/40">How much do you want to study daily?</p>
                </div>
                <div className="space-y-6">
                  <div className="p-8 bg-white/5 rounded-3xl border border-white/10 text-center">
                    <span className="text-6xl font-black text-cyan-400 mb-2 block">{data.studyHours}</span>
                    <span className="text-white/40 font-bold uppercase tracking-widest">Hours per day</span>
                    <input
                      type="range"
                      min="1"
                      max="12"
                      value={data.studyHours}
                      onChange={(e) => updateData({ studyHours: parseInt(e.target.value) })}
                      className="w-full mt-8 accent-cyan-500 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2">Daily Routine</h2>
                  <p className="text-white/40">When do you wake up and sleep?</p>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Wake Up Time</label>
                    <input
                      type="time"
                      value={data.wakeTime}
                      onChange={(e) => updateData({ wakeTime: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white text-xl font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Sleep Time</label>
                    <input
                      type="time"
                      value={data.sleepTime}
                      onChange={(e) => updateData({ sleepTime: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white text-xl font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2">Preferences</h2>
                  <p className="text-white/40">How should we schedule your exams?</p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {['daily', 'weekly'].map(f => (
                    <button
                      key={f}
                      onClick={() => updateData({ examFrequency: f as any })}
                      className={cn(
                        "p-6 rounded-3xl border transition-all duration-200 flex items-center justify-between group",
                        data.examFrequency === f ? "bg-cyan-500/10 border-cyan-500" : "bg-white/5 border-white/10"
                      )}
                    >
                      <div className="text-left">
                        <span className={cn("block font-bold text-xl capitalize", data.examFrequency === f ? "text-cyan-400" : "text-white")}>
                          {f} Exams
                        </span>
                        <span className="text-sm text-white/40">Get tested on your progress {f}</span>
                      </div>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                        data.examFrequency === f ? "bg-cyan-500 text-white scale-110" : "bg-white/5 text-transparent border border-white/10"
                      )}>
                        <Check className="w-5 h-5" />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-12 flex justify-between items-center">
            {step > 1 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="px-8 py-3 rounded-xl font-bold text-white/40 hover:text-white transition-colors"
              >
                Back
              </button>
            ) : <div />}
            
            <button
              onClick={() => step < 4 ? setStep(s => s + 1) : handleComplete()}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-10 py-4 rounded-2xl font-bold shadow-xl shadow-cyan-500/20 flex items-center gap-2 group transition-all duration-300"
            >
              {step === 4 ? 'Complete Setup' : 'Continue'}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
