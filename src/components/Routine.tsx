import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { motion } from 'motion/react';
import { 
  Clock, 
  Calendar, 
  Save, 
  Plus, 
  Trash2, 
  CheckCircle2,
  AlertCircle,
  Loader2,
  GraduationCap,
  BookOpen
} from 'lucide-react';
import { cn } from '../lib/utils';

interface RoutineProps {
  userProfile: UserProfile;
}

export default function Routine({ userProfile }: RoutineProps) {
  const [data, setData] = useState({
    board: userProfile.board || 'CBSE',
    class: userProfile.class || '10',
    studyHours: userProfile.studyHours || 4,
    wakeTime: userProfile.wakeTime || '06:00',
    sleepTime: userProfile.sleepTime || '22:00',
    busyDays: userProfile.busyDays || [],
    busyTimes: userProfile.busyTimes || []
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await updateDoc(doc(db, 'users', userProfile.uid), data);
      setMessage({ type: 'success', text: 'Routine updated successfully!' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userProfile.uid}`);
      setMessage({ type: 'error', text: 'Failed to update routine.' });
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day: string) => {
    setData(prev => ({
      ...prev,
      busyDays: prev.busyDays.includes(day) 
        ? prev.busyDays.filter(d => d !== day) 
        : [...prev.busyDays, day]
    }));
  };

  const addBusyTime = () => {
    setData(prev => ({
      ...prev,
      busyTimes: [...prev.busyTimes, { start: '09:00', end: '10:00' }]
    }));
  };

  const removeBusyTime = (index: number) => {
    setData(prev => ({
      ...prev,
      busyTimes: prev.busyTimes.filter((_, i) => i !== index)
    }));
  };

  const updateBusyTime = (index: number, field: 'start' | 'end', value: string) => {
    const newTimes = [...data.busyTimes];
    newTimes[index][field] = value;
    setData(prev => ({ ...prev, busyTimes: newTimes }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">My Routine</h1>
          <p className="text-white/40 font-medium">Customize your study schedule and daily habits</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-8 py-3 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Save Routine
        </button>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "p-4 rounded-2xl border flex items-center gap-3",
            message.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
          )}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-bold">{message.text}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Academic Info */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-cyan-400" />
            Academic Info
          </h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Board</label>
              <div className="grid grid-cols-2 gap-3">
                {['ICSE', 'CBSE'].map(b => (
                  <button
                    key={b}
                    onClick={() => setData(prev => ({ ...prev, board: b as any }))}
                    className={cn(
                      "py-3 rounded-xl border font-bold transition-all",
                      data.board === b ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                    )}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Class / Grade</label>
              <select
                value={data.class}
                onChange={(e) => setData(prev => ({ ...prev, class: e.target.value as any }))}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 appearance-none"
              >
                {['6', '7', '8', '9', '10', '11', '12'].map(c => (
                  <option key={c} value={c} className="bg-[#1a1a1a]">Grade {c}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Study Goals */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-blue-400" />
            Study Goals
          </h2>
          <div className="space-y-4">
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 text-center">
              <span className="text-5xl font-black text-blue-400 mb-1 block">{data.studyHours}</span>
              <span className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Hours per day</span>
              <input
                type="range"
                min="1"
                max="12"
                value={data.studyHours}
                onChange={(e) => setData(prev => ({ ...prev, studyHours: parseInt(e.target.value) }))}
                className="w-full mt-6 accent-blue-500 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Daily Times */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Clock className="w-6 h-6 text-purple-400" />
            Daily Times
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Wake Up</label>
              <input
                type="time"
                value={data.wakeTime}
                onChange={(e) => setData(prev => ({ ...prev, wakeTime: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Sleep</label>
              <input
                type="time"
                value={data.sleepTime}
                onChange={(e) => setData(prev => ({ ...prev, sleepTime: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
          </div>
        </section>

        {/* Busy Days */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Calendar className="w-6 h-6 text-green-400" />
            Busy Days
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {days.map(day => (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={cn(
                  "py-3 px-4 rounded-xl border text-sm font-bold transition-all",
                  data.busyDays.includes(day) 
                    ? "bg-green-500/20 border-green-500 text-green-400" 
                    : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </section>

        {/* Busy Timings */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Clock className="w-6 h-6 text-orange-400" />
              Busy Timings
            </h2>
            <button
              onClick={addBusyTime}
              className="p-2 hover:bg-white/10 rounded-xl text-orange-400 transition-all"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.busyTimes.map((time, i) => (
              <div key={i} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <input
                    type="time"
                    value={time.start}
                    onChange={(e) => updateBusyTime(i, 'start', e.target.value)}
                    className="bg-transparent text-white font-bold focus:outline-none"
                  />
                  <input
                    type="time"
                    value={time.end}
                    onChange={(e) => updateBusyTime(i, 'end', e.target.value)}
                    className="bg-transparent text-white font-bold focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => removeBusyTime(i)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {data.busyTimes.length === 0 && (
              <p className="text-center py-4 text-white/20 font-medium italic md:col-span-2">No busy timings added.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
