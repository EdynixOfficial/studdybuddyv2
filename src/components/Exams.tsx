import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Exam, Question } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { awardPoints } from '../lib/points';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  BookOpen, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Clock,
  Award,
  ChevronRight,
  History
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ExamsProps {
  userProfile: UserProfile;
}

export default function Exams({ userProfile }: ExamsProps) {
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examHistory, setExamHistory] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [subject, setSubject] = useState('Maths');
  const [chapter, setChapter] = useState('');

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  useEffect(() => {
    const q = query(
      collection(db, 'exams'),
      where('uid', '==', userProfile.uid),
      orderBy('date', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const exams = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
      setExamHistory(exams);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'exams');
    });

    return () => unsubscribe();
  }, [userProfile.uid]);

  const generateExam = async () => {
    if (!chapter.trim() || loading) return;
    setLoading(true);
    try {
      const prompt = `Generate a 20-mark MCQ exam for a ${userProfile.board} Grade ${userProfile.class} student.
      Subject: ${subject}
      Chapter: ${chapter}
      
      Requirements:
      - 20 questions total.
      - Each question should have 4 options.
      - Provide the correct answer for each.
      - Return ONLY a JSON array of questions with fields: question, options (array of 4 strings), answer (string matching one of the options).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const questions = JSON.parse(response.text || "[]");
      setActiveExam({
        uid: userProfile.uid,
        subject,
        chapter,
        score: 0,
        date: new Date().toISOString(),
        questions
      });
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setShowResult(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (showResult) return;
    setSelectedAnswer(answer);
    
    const newQuestions = [...activeExam!.questions];
    newQuestions[currentQuestionIndex].userAnswer = answer;
    setActiveExam({ ...activeExam!, questions: newQuestions });
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < activeExam!.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(activeExam!.questions[currentQuestionIndex + 1].userAnswer || null);
    } else {
      finishExam();
    }
  };

  const finishExam = async () => {
    const score = activeExam!.questions.reduce((acc, q) => acc + (q.userAnswer === q.answer ? 1 : 0), 0);
    const finalExam = { ...activeExam!, score };
    
    try {
      await addDoc(collection(db, 'exams'), finalExam);
      setActiveExam(finalExam);
      setShowResult(true);
      
      // Award points for completing an exam (base 50 + 5 per correct answer)
      const pointsEarned = 50 + (score * 5);
      await awardPoints(userProfile.uid, pointsEarned, `Completed ${subject} exam: ${chapter}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'exams');
    }
  };

  if (activeExam && !showResult) {
    const currentQuestion = activeExam.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / activeExam.questions.length) * 100;

    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{activeExam.subject}</span>
            <h2 className="text-2xl font-bold">{activeExam.chapter}</h2>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-white/40">Question {currentQuestionIndex + 1} of {activeExam.questions.length}</span>
          </div>
        </div>

        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
          />
        </div>

        <motion.div 
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl"
        >
          <h3 className="text-xl font-bold mb-8 leading-relaxed">{currentQuestion.question}</h3>
          
          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(option)}
                className={cn(
                  "p-6 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group",
                  selectedAnswer === option 
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" 
                    : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                )}
              >
                <span className="font-medium">{option}</span>
                <div className={cn(
                  "w-6 h-6 rounded-full border flex items-center justify-center",
                  selectedAnswer === option ? "bg-cyan-500 border-cyan-400 text-white" : "border-white/10"
                )}>
                  {selectedAnswer === option && <CheckCircle2 className="w-4 h-4" />}
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-between">
          <button 
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="px-8 py-3 rounded-xl font-bold text-white/40 hover:text-white disabled:opacity-0 transition-all"
          >
            Previous
          </button>
          <button 
            onClick={nextQuestion}
            disabled={!selectedAnswer}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-white font-bold px-10 py-3 rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all"
          >
            {currentQuestionIndex === activeExam.questions.length - 1 ? 'Finish Exam' : 'Next Question'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (showResult) {
    const score = activeExam!.score;
    const percentage = (score / 20) * 100;

    return (
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/5 border border-white/10 p-12 rounded-[3rem] backdrop-blur-xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-cyan-500/5 to-blue-600/5 pointer-events-none" />
          
          <div className="w-24 h-24 rounded-3xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-8 border border-cyan-500/20">
            <Award className="w-12 h-12 text-cyan-400" />
          </div>
          
          <h2 className="text-4xl font-black mb-2">Exam Completed!</h2>
          <p className="text-white/40 font-bold uppercase tracking-widest mb-12">{activeExam?.subject} • {activeExam?.chapter}</p>
          
          <div className="grid grid-cols-2 gap-8 mb-12">
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
              <span className="text-4xl font-black text-cyan-400 block mb-1">{score}/20</span>
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Score</span>
            </div>
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
              <span className="text-4xl font-black text-blue-400 block mb-1">{Math.round(percentage)}%</span>
              <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Success Rate</span>
            </div>
          </div>

          <button 
            onClick={() => {setActiveExam(null); setShowResult(false);}}
            className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-12 py-4 rounded-2xl shadow-xl shadow-cyan-500/20 transition-all"
          >
            Back to Exams
          </button>
        </motion.div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-left">Review Answers</h3>
          {activeExam?.questions.map((q, i) => (
            <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-2xl text-left flex gap-4">
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                q.userAnswer === q.answer ? "bg-green-400/10 text-green-400" : "bg-red-400/10 text-red-400"
              )}>
                {q.userAnswer === q.answer ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              </div>
              <div>
                <p className="font-bold mb-2">{q.question}</p>
                <p className="text-sm text-white/40">Your answer: <span className={cn(q.userAnswer === q.answer ? "text-green-400" : "text-red-400")}>{q.userAnswer}</span></p>
                {q.userAnswer !== q.answer && <p className="text-sm text-green-400">Correct answer: {q.answer}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Exams & Assessment</h1>
          <p className="text-white/40 font-medium">Test your knowledge with AI-generated MCQs</p>
        </div>
        <div className="flex items-center gap-3 bg-cyan-500/10 px-6 py-3 rounded-2xl border border-cyan-500/20">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span className="text-cyan-400 font-bold">AI Powered Testing</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* New Exam Form */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />
            
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <GraduationCap className="w-7 h-7 text-cyan-400" />
              Start New Test
            </h2>

            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Subject</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Maths', 'Physics', 'Chemistry', 'Bio'].map(s => (
                      <button
                        key={s}
                        onClick={() => setSubject(s)}
                        className={cn(
                          "py-4 rounded-2xl border transition-all duration-200 font-bold",
                          subject === s ? "bg-cyan-500/10 border-cyan-500 text-cyan-400" : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Chapter Name</label>
                  <div className="relative group">
                    <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-cyan-400 transition-colors" />
                    <input 
                      type="text" 
                      value={chapter}
                      onChange={(e) => setChapter(e.target.value)}
                      placeholder="e.g. Trigonometry, Cell Biology..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-cyan-500/5 rounded-3xl border border-cyan-500/10 flex gap-4">
                <Clock className="w-6 h-6 text-cyan-400 shrink-0" />
                <p className="text-sm text-white/60 leading-relaxed">
                  This exam will consist of 20 multiple-choice questions based on the {userProfile.board} Grade {userProfile.class} curriculum.
                </p>
              </div>

              <button 
                onClick={generateExam}
                disabled={!chapter.trim() || loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-5 rounded-2xl shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Generating Exam...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6" />
                    Generate AI Exam
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* History Sidebar */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <History className="w-6 h-6 text-blue-400" />
            Recent History
          </h2>

          <div className="space-y-4">
            {examHistory.length > 0 ? (
              examHistory.map((exam, i) => (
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
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        exam.score >= 15 ? "bg-green-400" : exam.score >= 10 ? "bg-amber-400" : "bg-red-400"
                      )} />
                      <span className="text-sm font-bold">{exam.score}/20</span>
                    </div>
                    <div className="text-xs font-bold text-white/40">
                      {Math.round((exam.score / 20) * 100)}%
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-white/5 border border-white/10 p-12 rounded-3xl text-center">
                <p className="text-white/40 text-sm">No history yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
