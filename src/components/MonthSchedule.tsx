import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Schedule } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { motion } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

interface MonthScheduleProps {
  userProfile: UserProfile;
}

export default function MonthSchedule({ userProfile }: MonthScheduleProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = endOfMonth.getDate();
  const startDay = startOfMonth.getDay();

  useEffect(() => {
    const firstDay = startOfMonth.toISOString().split('T')[0];
    const lastDay = endOfMonth.toISOString().split('T')[0];

    const q = query(
      collection(db, 'schedules'),
      where('uid', '==', userProfile.uid),
      where('date', '>=', firstDay),
      where('date', '<=', lastDay)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Schedule));
      setSchedules(docs);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'schedules');
    });

    return () => unsubscribe();
  }, [userProfile.uid, currentDate]);

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const padding = Array.from({ length: startDay }, (_, i) => i);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Monthly Overview</h1>
          <p className="text-white/40 font-medium">Track your study consistency throughout the month</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
          <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 px-4">
            <CalendarIcon className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-lg">{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[3rem] p-8 md:p-12 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="grid grid-cols-7 gap-4 mb-8">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center text-xs font-bold text-white/20 uppercase tracking-widest">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-4">
          {padding.map(i => <div key={`p-${i}`} className="aspect-square" />)}
          {days.map(day => {
            const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
            const daySchedule = schedules.find(s => s.date === dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            const completed = daySchedule?.tasks.filter(t => t.completed).length || 0;
            const total = daySchedule?.tasks.length || 0;
            const progress = total > 0 ? (completed / total) * 100 : 0;

            return (
              <motion.div
                key={day}
                whileHover={{ scale: 1.05 }}
                className={cn(
                  "aspect-square rounded-2xl border p-3 flex flex-col justify-between relative group transition-all duration-300",
                  isToday ? "bg-cyan-500/10 border-cyan-500/50" : "bg-white/5 border-white/10 hover:border-white/20"
                )}
              >
                <span className={cn("text-sm font-bold", isToday ? "text-cyan-400" : "text-white/40")}>{day}</span>
                
                {daySchedule && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="text-white/40">{completed}/{total}</span>
                      <span className="text-cyan-400">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}

                {isToday && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/50 animate-pulse" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
              <CheckCircle2 className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Consistency</p>
              <p className="text-2xl font-black">{schedules.length} Days</p>
            </div>
          </div>
          <p className="text-sm text-white/40">Days with active study schedules this month.</p>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
              <Clock className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Total Hours</p>
              <p className="text-2xl font-black">{schedules.length * (userProfile.studyHours || 0)}h</p>
            </div>
          </div>
          <p className="text-sm text-white/40">Estimated total study time invested this month.</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 p-8 rounded-[2.5rem] backdrop-blur-xl flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-cyan-400">AI Insight</span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed italic">
            "Your consistency is improving! You've studied 15% more this week compared to last week. Keep it up!"
          </p>
        </div>
      </div>
    </div>
  );
}
