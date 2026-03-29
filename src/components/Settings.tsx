import { useState, useEffect } from 'react';
import { doc, updateDoc, onSnapshot, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../firebase';
import { UserProfile, ExamSchedule } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Clock, 
  Calendar, 
  Users, 
  Shield, 
  Save, 
  Plus, 
  Trash2, 
  CheckCircle2,
  AlertCircle,
  Loader2,
  GraduationCap,
  MapPin
} from 'lucide-react';
import { cn } from '../lib/utils';
import { calculateLevel, getProgressToNextLevel } from '../lib/points';

interface SettingsProps {
  userProfile: UserProfile;
}

export default function Settings({ userProfile }: SettingsProps) {
  const [displayName, setDisplayName] = useState(userProfile.displayName || '');
  const [examSchedules, setExamSchedules] = useState<ExamSchedule[]>(userProfile.examSchedules || []);
  const [newExam, setNewExam] = useState<Partial<ExamSchedule>>({ subject: '', date: '', time: '', room: '' });
  const [parentEmail, setParentEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const level = calculateLevel(userProfile.experience || 0);
  const levelProgress = getProgressToNextLevel(userProfile.experience || 0);

  const handleUpdateProfile = async () => {
    setLoading(true);
    setMessage(null);
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName });
      }
      await updateDoc(doc(db, 'users', userProfile.uid), {
        displayName,
        examSchedules
      });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const addExam = () => {
    if (!newExam.subject || !newExam.date || !newExam.time) return;
    setExamSchedules([...examSchedules, { ...newExam, id: Math.random().toString(36).substr(2, 9) } as ExamSchedule]);
    setNewExam({ subject: '', date: '', time: '', room: '' });
  };

  const removeExam = (id: string) => {
    setExamSchedules(examSchedules.filter(e => e.id !== id));
  };

  const handleAddParent = async () => {
    if (!parentEmail) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'users'), where('email', '==', parentEmail), limit(1));
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        setMessage({ type: 'error', text: 'Parent user not found.' });
        return;
      }
      const parentUid = snapshot.docs[0].id;
      await updateDoc(doc(db, 'users', userProfile.uid), { parentUid });
      setMessage({ type: 'success', text: 'Parent linked successfully!' });
      setParentEmail('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userProfile.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const triggerTestForChild = async (childUid: string) => {
    try {
      await updateDoc(doc(db, 'users', childUid), { testTriggered: true });
      setMessage({ type: 'success', text: 'Test triggered for child!' });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${childUid}`);
    }
  };

  const [children, setChildren] = useState<UserProfile[]>([]);
  useEffect(() => {
    const q = query(collection(db, 'users'), where('parentUid', '==', userProfile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChildren(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'users');
    });
    return () => unsubscribe();
  }, [userProfile.uid]);

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Settings</h1>
          <p className="text-white/40 font-medium">Manage your profile and parent controls</p>
        </div>
        <button
          onClick={handleUpdateProfile}
          disabled={loading}
          className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-8 py-3 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Save Changes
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
        {/* Profile Section */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <User className="w-6 h-6 text-cyan-400" />
              Account Profile
            </h2>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Level {level}</span>
              <div className="w-24 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-cyan-500" style={{ width: `${levelProgress}%` }} />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                placeholder="Your Name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Email Address</label>
              <input
                type="email"
                value={userProfile.email}
                disabled
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white/40 cursor-not-allowed"
              />
            </div>
            <div className="pt-4 flex items-center justify-between p-4 bg-cyan-500/5 rounded-2xl border border-cyan-500/10">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Total Points</span>
              <span className="text-2xl font-black text-white">{userProfile.points || 0}</span>
            </div>
          </div>
        </section>

        {/* Exam Schedule Section */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-red-400" />
            Exam Schedule
          </h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <input
                  type="text"
                  value={newExam.subject}
                  onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })}
                  placeholder="Subject (e.g. Mathematics)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                />
              </div>
              <input
                type="date"
                value={newExam.date}
                onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
              />
              <input
                type="time"
                value={newExam.time}
                onChange={(e) => setNewExam({ ...newExam, time: e.target.value })}
                className="bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
              />
              <div className="col-span-2 flex gap-2">
                <input
                  type="text"
                  value={newExam.room}
                  onChange={(e) => setNewExam({ ...newExam, room: e.target.value })}
                  placeholder="Room/Hall (Optional)"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                />
                <button
                  onClick={addExam}
                  className="bg-red-500 hover:bg-red-400 text-white p-3 rounded-xl transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <AnimatePresence>
                {examSchedules.map((exam) => (
                  <motion.div
                    key={exam.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{exam.subject}</span>
                        <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                          {new Date(exam.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-white/40 font-medium">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {exam.time}</span>
                        {exam.room && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {exam.room}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeExam(exam.id!)}
                      className="p-2 text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {examSchedules.length === 0 && (
                <p className="text-center text-xs text-white/40 py-4">No exams added yet.</p>
              )}
            </div>
          </div>
        </section>

        {/* Parent Mode Section */}
        <section className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-xl space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Shield className="w-6 h-6 text-green-400" />
            Parent Mode
          </h2>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Link a Parent</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all"
                />
                <button
                  onClick={handleAddParent}
                  className="bg-green-500 hover:bg-green-400 text-white font-bold px-6 rounded-2xl transition-all"
                >
                  Link
                </button>
              </div>
            </div>

            {children.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-white/10">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Your Children</label>
                <div className="space-y-3">
                  {children.map(child => (
                    <div key={child.uid} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
                      <div>
                        <p className="font-bold">{child.displayName || 'Child'}</p>
                        <p className="text-xs text-white/40">{child.email}</p>
                      </div>
                      <button
                        onClick={() => triggerTestForChild(child.uid)}
                        className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-xl border border-cyan-500/20 text-xs font-bold transition-all"
                      >
                        Trigger Test
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
