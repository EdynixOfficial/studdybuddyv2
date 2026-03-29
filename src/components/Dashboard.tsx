import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Schedule, Exam } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Calendar as CalendarIcon,
  ArrowRight,
  Sparkles,
  Award,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

import { calculateLevel, getProgressToNextLevel } from '../lib/points';

interface DashboardProps {
  userProfile: UserProfile;
}

export default function Dashboard({ userProfile }: DashboardProps) {
  const [todaySchedule, setTodaySchedule] = useState<Schedule | null>(null);
  const [recentExams, setRecentExams] = useState<Exam[]>([]);
  const today = new Date().toISOString().split('T')[0];

  const level = calculateLevel(userProfile.experience || 0);
  const levelProgress = getProgressToNextLevel(userProfile.experience || 0);

  useEffect(() => {
    const q = query(
      collection(db, 'schedules'),
      where('uid', '==', userProfile.uid),
      where('date', '==', today)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setTodaySchedule({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Schedule);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'schedules');
    });

    return () => unsubscribe();
  }, [userProfile.uid, today]);

  useEffect(() => {
    const q = query(
      collection(db, 'exams'),
      where('uid', '==', userProfile.uid),
      orderBy('date', 'desc'),
      limit(3)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const exams = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
      setRecentExams(exams);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'exams');
    });

    return () => unsubscribe();
  }, [userProfile.uid]);

  const completedTasks = todaySchedule?.tasks.filter(t => t.completed).length || 0;
  const totalTasks = todaySchedule?.tasks.length || 0;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-bold tracking-tight mb-2"
          >
            Welcome back, <span className="text-cyan-400">{userProfile.displayName || 'Student'}</span>!
          </motion.h1>
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-xs">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">
                <span>Level {level}</span>
                <span>{Math.round(levelProgress)}% to Level {level + 1}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                />
              </div>
            </div>
            <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold">
              {userProfile.points || 0} Points
            </div>
          </div>
        </div>
        <Link 
          to="/ai-helper"
          className="inline-flex items-center gap-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 px-6 py-3 rounded-2xl border border-cyan-500/20 transition-all group"
        >
          <Sparkles className="w-5 h-5" />
          <span className="font-bold">Ask StudySage</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Study Hours', value: `${userProfile.studyHours}h`, icon: Clock, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
          { label: 'Tasks Done', value: `${completedTasks}/${totalTasks}`, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Avg Score', value: '85%', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Grade', value: userProfile.class, icon: Award, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-xl relative group overflow-hidden"
          >
            <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br", stat.bg)} />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black">{stat.value}</p>
              </div>
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border border-white/10", stat.bg, stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Study Routine Summary */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Clock className="w-6 h-6 text-orange-400" />
                My Routine
              </h2>
              <Link to="/routine" className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white">
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 font-bold text-xs uppercase tracking-widest">Wake Up</span>
                <span className="font-bold text-lg">{userProfile.wakeTime}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 font-bold text-xs uppercase tracking-widest">Sleep</span>
                <span className="font-bold text-lg">{userProfile.sleepTime}</span>
              </div>
            </div>
            <Link
              to="/routine"
              className="mt-6 w-full bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-2xl border border-white/10 transition-all text-center"
            >
              Edit Routine
            </Link>
          </motion.div>

          {/* Upcoming Exams Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <CalendarIcon className="w-5 h-5 text-red-400" />
                Upcoming Exams
              </h2>
              <Link to="/settings" className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white">
                <Plus className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {userProfile.examSchedules && userProfile.examSchedules.length > 0 ? (
                userProfile.examSchedules
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .slice(0, 3)
                  .map((exam, i) => (
                    <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10 group hover:bg-white/10 transition-all">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-sm">{exam.subject}</span>
                        <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">
                          {new Date(exam.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-white/40 font-medium">
                        <span>{exam.time}</span>
                        {exam.room && <span>Room: {exam.room}</span>}
                      </div>
                    </div>
                  ))
              ) : (
                <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-xs text-white/40 font-medium">No exams scheduled.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Today's Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-6 h-6 text-cyan-400" />
              Today's Schedule
            </h2>
            <Link to="/week-schedule" className="text-sm font-bold text-cyan-400 hover:underline">View All</Link>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full" />
            
            {todaySchedule ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden mr-4">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                    />
                  </div>
                  <span className="text-sm font-bold text-cyan-400">{Math.round(progress)}% Done</span>
                </div>

                <div className="space-y-4">
                  {todaySchedule.tasks.map((task, i) => (
                    <div 
                      key={i}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200",
                        task.completed ? "bg-white/5 border-white/5 opacity-50" : "bg-white/10 border-white/10"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex flex-col items-center justify-center font-bold text-[10px]",
                        task.completed ? "bg-white/5 text-white/20" : "bg-cyan-500/20 text-cyan-400"
                      )}>
                        <span>{task.time.split(':')[0]}</span>
                        <span>{task.time.split(':')[1]}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-lg">{task.task}</p>
                        <p className="text-xs text-white/40 uppercase tracking-widest font-bold">{task.subject}</p>
                      </div>
                      {task.completed && <CheckCircle2 className="w-6 h-6 text-green-400" />}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <CalendarIcon className="w-8 h-8 text-white/20" />
                </div>
                <p className="text-white/40 font-medium mb-6">No schedule for today yet.</p>
                <Link 
                  to="/week-schedule"
                  className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
                >
                  Create Schedule
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Performance */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            Performance
          </h2>

          <div className="space-y-4">
            {recentExams.length > 0 ? (
              recentExams.map((exam, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-xl group hover:bg-white/10 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">{exam.subject}</span>
                    <span className="text-xs text-white/40">{new Date(exam.date).toLocaleDateString()}</span>
                  </div>
                  <p className="font-bold text-lg mb-4">{exam.chapter}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                      <span className="text-sm font-bold">{exam.score}/20</span>
                    </div>
                    <div className="text-xs font-bold text-white/40">
                      {Math.round((exam.score / 20) * 100)}%
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl text-center">
                <p className="text-white/40 text-sm">No exams taken yet.</p>
              </div>
            )}
            
            <Link 
              to="/exams"
              className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-white/10 hover:bg-white/5 transition-all group"
            >
              <span className="font-bold text-sm">Take an Exam</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
