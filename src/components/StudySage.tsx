import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { UserProfile, ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  Youtube, 
  FileText, 
  Image as ImageIcon, 
  Paperclip, 
  X, 
  Loader2,
  Bot,
  User,
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';
import { awardPoints } from '../lib/points';

interface StudySageProps {
  userProfile: UserProfile;
}

export default function StudySage({ userProfile }: StudySageProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'video' | 'homework'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: `Hello ${userProfile.displayName || 'Student'}! I'm StudySage, your AI study companion. How can I help you with your ${userProfile.board} Grade ${userProfile.class} studies today?`, timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: messages.concat(userMsg).map(m => ({ role: m.role, parts: [{ text: m.content }] })),
        config: {
          systemInstruction: `You are StudySage, a helpful and encouraging AI study companion for a student named ${userProfile.displayName || 'Student'} in ${userProfile.board} Grade ${userProfile.class}. 
          
          YOUR KNOWLEDGE ABOUT THE USER:
          - Name: ${userProfile.displayName || 'Unknown'}
          - Board: ${userProfile.board || 'Unknown'}
          - Grade: ${userProfile.class || 'Unknown'}
          - Points: ${userProfile.points || 0}
          - Level: ${userProfile.level || 1}
          - Study Hours: ${userProfile.studyHours || 0}
          - Wake Time: ${userProfile.wakeTime || 'Unknown'}
          - Sleep Time: ${userProfile.sleepTime || 'Unknown'}
          - Upcoming Exams: ${JSON.stringify(userProfile.examSchedules || [])}

          YOUR KNOWLEDGE ABOUT THE WEBSITE (STUDDYBUDDY):
          - StuddyBuddy is an all-in-one student productivity platform.
          - Features: AI Study Helper (StudySage), Pomodoro Timer, Week/Month Schedule, Exam Performance Tracking, Routine Management, and a gamified Points System.
          - Points System: Users earn points for tasks, exams, and using AI. Leveling up happens every 1000 XP (1 point = 10 XP).

          STRICT PRIVACY RULES:
          - You CAN provide data about the current user (${userProfile.displayName}) if they ask.
          - You CAN explain website features.
          - You MUST NEVER provide data about ANY OTHER user. If asked for someone else's data, politely refuse and state that you only have access to the current user's information.

          Focus on subjects like Maths, Physics, Chemistry, and Biology. 
          Provide clear, concise explanations, step-by-step solutions, and study tips. 
          Always be encouraging and supportive.`
        }
      });

      const modelMsg: ChatMessage = { 
        role: 'model', 
        content: response.text || "I'm sorry, I couldn't process that request.", 
        timestamp: Date.now() 
      };
      setMessages(prev => [...prev, modelMsg]);
      
      // Award points for using AI
      await awardPoints(userProfile.uid, 5, 'Used StudySage AI');
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', content: "Error: Failed to connect to AI service.", timestamp: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleVideoSummarize = async () => {
    if (!videoUrl.trim() || loading) return;
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: `Summarize this video: ${videoUrl}`, timestamp: Date.now() }]);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Please provide a detailed summary of the educational content in this YouTube video: ${videoUrl}. 
        Focus on key concepts, formulas, and important points relevant to a ${userProfile.board} Grade ${userProfile.class} student. 
        Structure the summary with headings and bullet points.`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setMessages(prev => [...prev, { 
        role: 'model', 
        content: response.text || "I couldn't summarize the video. Please check the link.", 
        timestamp: Date.now() 
      }]);
      setVideoUrl('');
      setActiveTab('chat');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result as string);
        reader.readAsDataURL(selectedFile);
      }
    }
  };

  const handleHomeworkSolve = async () => {
    if (!file || loading) return;
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: "Solving homework from uploaded file...", timestamp: Date.now() }]);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType: file.type } },
              { text: `Solve the questions in this ${file.type.startsWith('image/') ? 'image' : 'document'}. 
              Provide step-by-step solutions for a ${userProfile.board} Grade ${userProfile.class} student. 
              Focus on Maths, Physics, Chemistry, or Biology.` }
            ]
          }
        });

        setMessages(prev => [...prev, { 
          role: 'model', 
          content: response.text || "I couldn't solve the questions in the file.", 
          timestamp: Date.now() 
        }]);
        setFile(null);
        setFilePreview(null);
        setActiveTab('chat');
        setLoading(false);
      };
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col gap-6">
      {/* Header Tabs */}
      <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 w-fit">
        {[
          { id: 'chat', label: 'AI Chat', icon: MessageSquare },
          { id: 'video', label: 'Video Summarizer', icon: Youtube },
          { id: 'homework', label: 'Homework Solver', icon: FileText },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300",
              activeTab === tab.id 
                ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" 
                : "text-white/40 hover:text-white/60"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Chat Area */}
        <div className="flex-1 bg-white/5 border border-white/10 rounded-[2.5rem] flex flex-col backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-cyan-500/5 to-transparent pointer-events-none" />
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-4 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                    msg.role === 'user' ? "bg-white/10 border-white/20" : "bg-cyan-500/10 border-cyan-500/20"
                  )}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5 text-cyan-400" />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-cyan-500 text-white font-medium" 
                      : "bg-white/5 border border-white/10 text-white/80"
                  )}>
                    <div className="markdown-body">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && (
              <div className="flex gap-4 max-w-[85%]">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  <span className="text-sm text-white/40 font-medium">StudySage is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-white/10 bg-black/20 backdrop-blur-xl">
            {activeTab === 'chat' && (
              <form onSubmit={handleChat} className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about your studies..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white p-4 rounded-2xl shadow-lg shadow-cyan-500/20 transition-all"
                >
                  <Send className="w-6 h-6" />
                </button>
              </form>
            )}

            {activeTab === 'video' && (
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Paste YouTube video link here..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                  />
                </div>
                <button
                  onClick={handleVideoSummarize}
                  disabled={!videoUrl.trim() || loading}
                  className="bg-red-500 hover:bg-red-400 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-red-500/20 transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  Summarize
                </button>
              </div>
            )}

            {activeTab === 'homework' && (
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <label className="flex items-center gap-3 w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white/40 cursor-pointer hover:bg-white/10 transition-all">
                    {file ? (
                      <div className="flex items-center gap-2 text-white">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <span className="font-medium">{file.name}</span>
                      </div>
                    ) : (
                      <>
                        <Paperclip className="w-5 h-5" />
                        <span className="font-medium">Upload photo, video, or document...</span>
                      </>
                    )}
                    <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,video/*,.pdf,.doc,.docx" />
                  </label>
                  {filePreview && (
                    <div className="absolute bottom-full mb-4 left-0 p-2 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
                      <img src={filePreview} alt="Preview" className="w-32 h-32 object-cover rounded-xl" />
                      <button onClick={() => {setFile(null); setFilePreview(null);}} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleHomeworkSolve}
                  disabled={!file || loading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  Solve
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              AI Capabilities
            </h3>
            <ul className="space-y-4">
              {[
                { title: 'Doubt Solver', desc: 'Clear your concepts in seconds', icon: MessageSquare },
                { title: 'Step-by-Step', desc: 'Detailed solutions for Maths & Science', icon: ArrowRight },
                { title: 'Video Summaries', desc: 'Watch less, learn more', icon: Youtube },
                { title: 'File Analysis', desc: 'Upload docs for instant help', icon: FileText },
              ].map((item, i) => (
                <li key={i} className="flex gap-3 group">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors">
                    <item.icon className="w-4 h-4 text-white/40 group-hover:text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="text-xs text-white/40">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/20 p-6 rounded-[2rem] backdrop-blur-xl">
            <h3 className="text-lg font-bold mb-2">Study Tip</h3>
            <p className="text-sm text-white/70 leading-relaxed">
              "The best way to learn is to teach. Try explaining a concept to StudySage to see if you truly understand it!"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
