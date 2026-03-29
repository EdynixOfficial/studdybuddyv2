import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Schedule as ScheduleType, Task } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { awardPoints } from '../lib/points';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Trash2, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Upload,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ScheduleProps {
  userProfile: UserProfile;
}

export default function ScheduleView({ userProfile }: ScheduleProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [schedule, setSchedule] = useState<ScheduleType | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  useEffect(() => {
    const q = query(
      collection(db, 'schedules'),
      where('uid', '==', userProfile.uid),
      where('date', '==', selectedDate)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setSchedule({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as ScheduleType);
      } else {
        setSchedule(null);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'schedules');
    });

    return () => unsubscribe();
  }, [userProfile.uid, selectedDate]);

  const handleReschedule = async () => {
    setIsRescheduling(true);
    try {
      const prompt = `Create a study schedule for a ${userProfile.board} Grade ${userProfile.class} student for the date ${selectedDate}.
      User Preferences:
      - Daily Study Hours: ${userProfile.studyHours}
      - Wake Up Time: ${userProfile.wakeTime}
      - Sleep Time: ${userProfile.sleepTime}
      - Busy Times: ${JSON.stringify(userProfile.busyTimes || [])}
      - Busy Days: ${JSON.stringify(userProfile.busyDays || [])}
      
      Requirements:
      - Focus on Maths, Physics, Chemistry, and Biology.
      - Do not schedule during busy times or sleep times.
      - Break the study hours into 45-60 minute sessions with 10-15 minute breaks.
      - Return ONLY a JSON array of tasks with fields: time (HH:MM), subject, task, completed (false).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const tasks = JSON.parse(response.text || "[]");
      const scheduleId = schedule?.id || `${userProfile.uid}_${selectedDate}`;
      
      await setDoc(doc(db, 'schedules', scheduleId), {
        uid: userProfile.uid,
        date: selectedDate,
        tasks
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'schedules');
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleUploadSchedule = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
      });

      const base64Data = await base64Promise;

      const prompt = `I am uploading an image of my current study schedule. 
      Please read it carefully and convert it into a structured JSON format.
      
      Requirements:
      - The date for this schedule is ${selectedDate}.
      - Return ONLY a JSON array of tasks with fields: time (HH:MM), subject, task, completed (false).
      - If a subject is not clear, categorize it as "General Study".
      - Ensure the times are in 24-hour format (HH:MM).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { text: prompt },
          { inlineData: { data: base64Data, mimeType: file.type } }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const tasks = JSON.parse(response.text || "[]");
      const scheduleId = schedule?.id || `${userProfile.uid}_${selectedDate}`;
      
      await setDoc(doc(db, 'schedules', scheduleId), {
        uid: userProfile.uid,
        date: selectedDate,
        tasks
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'schedules');
    } finally {
      setIsUploading(false);
    }
  };

  const toggleTask = async (index: number) => {
    if (!schedule) return;
    const newTasks = [...schedule.tasks];
    const wasCompleted = newTasks[index].completed;
    newTasks[index].completed = !wasCompleted;
    
    try {
      await setDoc(doc(db, 'schedules', schedule.id!), {
        ...schedule,
        tasks: newTasks
      });
      
      // Award points if the task was just completed
      if (!wasCompleted) {
        await awardPoints(userProfile.uid, 10, `Completed task: ${newTasks[index].task}`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `schedules/${schedule.id}`);
    }
  };

  const deleteSchedule = async () => {
    if (!schedule?.id) return;
    try {
      await deleteDoc(doc(db, 'schedules', schedule.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `schedules/${schedule.id}`);
    }
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Study Schedule</h1>
          <p className="text-white/40 font-medium">AI-optimized planning for your academic success</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
          <button 
            onClick={() => changeDate(-1)}
            className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 px-4">
            <CalendarIcon className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-lg">{new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
          <button 
            onClick={() => changeDate(1)}
            className="p-2 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Schedule View */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl relative overflow-hidden min-h-[500px]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />
            
            {schedule ? (
              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">Today's Plan</h2>
                  <button 
                    onClick={deleteSchedule}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  {schedule.tasks.map((task, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => toggleTask(i)}
                      className={cn(
                        "flex items-center gap-6 p-5 rounded-3xl border cursor-pointer transition-all duration-300 group",
                        task.completed 
                          ? "bg-white/5 border-white/5 opacity-50" 
                          : "bg-white/10 border-white/10 hover:border-cyan-500/50 hover:bg-white/[0.12]"
                      )}
                    >
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-xs transition-colors",
                        task.completed ? "bg-white/5 text-white/20" : "bg-cyan-500/20 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white"
                      )}>
                        <span>{task.time.split(':')[0]}</span>
                        <span>{task.time.split(':')[1]}</span>
                      </div>
                      <div className="flex-1">
                        <p className={cn("font-bold text-xl mb-1", task.completed && "line-through")}>{task.task}</p>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{task.subject}</span>
                          <div className="w-1 h-1 rounded-full bg-white/20" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/40">45 MINS</span>
                        </div>
                      </div>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                        task.completed ? "bg-green-400 text-white" : "bg-white/5 text-transparent border border-white/10 group-hover:border-cyan-500/50"
                      )}>
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 relative z-10">
                <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 border border-white/10">
                  <CalendarIcon className="w-12 h-12 text-white/20" />
                </div>
                <h3 className="text-2xl font-bold mb-2">No Schedule Found</h3>
                <p className="text-white/40 max-w-xs mx-auto mb-10">
                  Let our AI create a personalized study plan based on your preferences and goals.
                </p>
                <button 
                  onClick={handleReschedule}
                  disabled={isRescheduling}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-10 py-4 rounded-2xl shadow-xl shadow-cyan-500/20 flex items-center gap-3 transition-all disabled:opacity-50"
                >
                  {isRescheduling ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6" />
                      Generate AI Schedule
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              AI Actions
            </h3>
            
            <div className="space-y-4">
              <button
                onClick={handleReschedule}
                disabled={isRescheduling}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isRescheduling ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Generate AI Schedule
              </button>

              <div className="relative">
                <input
                  type="file"
                  id="schedule-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleUploadSchedule}
                  disabled={isUploading}
                />
                <label
                  htmlFor="schedule-upload"
                  className={cn(
                    "w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer",
                    isUploading && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                  Upload My Schedule
                </label>
              </div>

              <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-white/40 leading-relaxed">
                    Upload an image of your existing schedule, and StudySage will digitize it for you.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" />
              Your Routine
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-sm text-white/40 font-bold uppercase tracking-widest">Wake Up</span>
                <span className="font-bold text-lg">{userProfile.wakeTime}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-sm text-white/40 font-bold uppercase tracking-widest">Sleep</span>
                <span className="font-bold text-lg">{userProfile.sleepTime}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-sm text-white/40 font-bold uppercase tracking-widest">Study Goal</span>
                <span className="font-bold text-lg text-cyan-400">{userProfile.studyHours}h/day</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
