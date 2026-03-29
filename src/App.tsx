import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import { handleFirestoreError, OperationType } from './lib/firestore-errors';
import Layout from './components/Layout';
import Auth from './components/Auth';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import StudySage from './components/StudySage';
import Pomodoro from './components/Pomodoro';
import ScheduleView from './components/Schedule';
import MonthSchedule from './components/MonthSchedule';
import Exams from './components/Exams';
import Settings from './components/Settings';
import Routine from './components/Routine';
import { Loader2, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTestModal, setShowTestModal] = useState(false);

  useEffect(() => {
    let unsubProfile: (() => void) | undefined;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = undefined;
      }

      if (currentUser) {
        try {
          // Initial fetch to speed up first render
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          }

          // Real-time profile updates
          unsubProfile = onSnapshot(doc(db, 'users', currentUser.uid), (snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data() as UserProfile;
              setUserProfile(data);
              if (data.testTriggered) {
                setShowTestModal(true);
              }
            } else {
              setUserProfile(null);
            }
            setLoading(false);
          }, (error) => {
            handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
            setLoading(false);
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
          setLoading(false);
        }
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
          <p className="text-white/40 font-bold tracking-widest uppercase text-xs">Loading StuddyBuddy...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Auth />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    );
  }

  // If we have a user but no profile yet, we should wait or show a loading state
  // This prevents passing null userProfile to components
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
          <p className="text-white/40 font-bold tracking-widest uppercase text-xs">Preparing your profile...</p>
        </div>
      </div>
    );
  }

  if (userProfile && !userProfile.onboarded) {
    return <Onboarding user={user} onComplete={() => {}} />;
  }

  return (
    <Router>
      <Layout user={userProfile}>
        <Routes>
          <Route path="/" element={<Dashboard userProfile={userProfile!} />} />
          <Route path="/ai-helper" element={<StudySage userProfile={userProfile!} />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/week-schedule" element={<ScheduleView userProfile={userProfile!} />} />
          <Route path="/month-schedule" element={<MonthSchedule userProfile={userProfile!} />} />
          <Route path="/exams" element={<Exams userProfile={userProfile!} />} />
          <Route path="/routine" element={<Routine userProfile={userProfile!} />} />
          <Route path="/settings" element={<Settings userProfile={userProfile!} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>

      <AnimatePresence>
        {showTestModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowTestModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#0a0a0a] border border-cyan-500/30 w-full max-w-lg rounded-[2.5rem] p-10 relative z-10 shadow-2xl shadow-cyan-500/20 text-center"
            >
              <div className="w-20 h-20 rounded-3xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-6 border border-cyan-500/30">
                <Sparkles className="w-10 h-10 text-cyan-400" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Parent Triggered Test!</h2>
              <p className="text-white/40 mb-8 leading-relaxed">
                Your parent has requested a quick knowledge check. Are you ready to show what you've learned?
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={async () => {
                    if (userProfile) {
                      try {
                        await updateDoc(doc(db, 'users', userProfile.uid), { testTriggered: false });
                      } catch (err) {
                        handleFirestoreError(err, OperationType.UPDATE, `users/${userProfile.uid}`);
                      }
                    }
                    setShowTestModal(false);
                    window.location.href = '/exams';
                  }}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 group transition-all"
                >
                  Start Exam Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={async () => {
                    if (userProfile) {
                      try {
                        await updateDoc(doc(db, 'users', userProfile.uid), { testTriggered: false });
                      } catch (err) {
                        handleFirestoreError(err, OperationType.UPDATE, `users/${userProfile.uid}`);
                      }
                    }
                    setShowTestModal(false);
                  }}
                  className="w-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white font-bold py-4 rounded-2xl transition-all"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Router>
  );
}
