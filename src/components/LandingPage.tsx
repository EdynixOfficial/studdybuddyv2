import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Brain, 
  Calendar, 
  Trophy, 
  Clock, 
  ArrowRight, 
  CheckCircle2,
  Zap,
  Shield
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
              <img 
                src="https://api.dicebear.com/7.x/bottts/svg?seed=StuddyBuddy&backgroundColor=0ea5e9&radius=10" 
                alt="StuddyBuddy Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-bold text-xl tracking-tight">StuddyBuddy</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#ai" className="hover:text-white transition-colors">StudySage AI</a>
            <a href="#gamification" className="hover:text-white transition-colors">Gamification</a>
          </div>
          <Link 
            to="/login"
            className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm hover:bg-white/90 transition-all"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-cyan-400 text-xs font-bold tracking-widest uppercase mb-8"
            >
              <Sparkles className="w-4 h-4" />
              The Future of Academic Success
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[0.9]"
            >
              Study <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">Smarter</span>,<br />Not Harder.
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-white/40 font-medium mb-12 max-w-2xl mx-auto"
            >
              StuddyBuddy combines advanced AI with gamified learning to help you master your subjects, track your progress, and stay motivated.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link 
                to="/login"
                className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-10 py-5 rounded-2xl shadow-2xl shadow-cyan-500/20 flex items-center justify-center gap-3 transition-all text-lg"
              >
                Start Your Journey
                <ArrowRight className="w-6 h-6" />
              </Link>
              <a 
                href="#features"
                className="w-full sm:w-auto bg-white/5 hover:bg-white/10 text-white font-bold px-10 py-5 rounded-2xl border border-white/10 transition-all text-lg"
              >
                Explore Features
              </a>
            </motion.div>
          </div>

          {/* App Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-24 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent z-10" />
            <div className="rounded-[3rem] border border-white/10 bg-white/5 p-4 backdrop-blur-xl overflow-hidden shadow-2xl shadow-cyan-500/10">
              <img 
                src="https://picsum.photos/seed/dashboard/1920/1080" 
                alt="App Dashboard" 
                className="w-full h-auto rounded-[2rem] opacity-80"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Everything you need to excel.</h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto">A complete academic ecosystem designed to keep you ahead of the curve.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain className="w-8 h-8 text-cyan-400" />,
                title: "StudySage AI",
                description: "Your personal AI tutor that knows your schedule, subjects, and goals. Ask anything, anytime."
              },
              {
                icon: <Trophy className="w-8 h-8 text-yellow-400" />,
                title: "Gamified Levels",
                description: "Earn points for completing tasks and passing exams. Level up your academic profile."
              },
              {
                icon: <Calendar className="w-8 h-8 text-blue-400" />,
                title: "Smart Scheduling",
                description: "AI-optimized study plans that adapt to your routine, busy times, and upcoming exams."
              },
              {
                icon: <Clock className="w-8 h-8 text-purple-400" />,
                title: "Pomodoro Timer",
                description: "Stay focused with integrated focus sessions and break reminders designed for students."
              },
              {
                icon: <Zap className="w-8 h-8 text-orange-400" />,
                title: "Instant Quizzes",
                description: "Generate practice tests from your syllabus to check your knowledge instantly."
              },
              {
                icon: <Shield className="w-8 h-8 text-green-400" />,
                title: "Privacy First",
                description: "Your data is yours. We ensure your academic profile is secure and private."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-white/40 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section id="ai" className="py-32 bg-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold tracking-widest uppercase mb-8">
                <Sparkles className="w-4 h-4" />
                Meet StudySage
              </div>
              <h2 className="text-5xl md:text-6xl font-bold mb-8 leading-tight">Your AI Academic Companion.</h2>
              <div className="space-y-6 mb-12">
                {[
                  "Understands your specific board and grade",
                  "Creates personalized study schedules",
                  "Generates practice tests on any topic",
                  "Provides instant help with difficult concepts"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    </div>
                    <span className="text-lg text-white/60 font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <Link 
                to="/login"
                className="inline-flex items-center gap-2 text-cyan-400 font-bold hover:gap-4 transition-all"
              >
                Try StudySage AI <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="relative">
              <div className="rounded-[3rem] border border-white/10 bg-black p-8 shadow-2xl relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <p className="font-bold">StudySage</p>
                    <p className="text-xs text-white/40">Always Active</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-sm text-white/60 max-w-[80%]">
                    How can I help you with your Grade 8 Physics today?
                  </div>
                  <div className="p-4 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 text-sm text-white ml-auto max-w-[80%]">
                    Can you explain Newton's Second Law with an example?
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-sm text-white/60 max-w-[90%]">
                    Certainly! Newton's Second Law states that F = ma. Imagine pushing a shopping cart...
                  </div>
                </div>
              </div>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 blur-[60px] rounded-full" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-700 rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-7xl font-black mb-8 leading-tight">Ready to level up your grades?</h2>
              <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto font-medium">
                Join thousands of students who are already using StuddyBuddy to achieve academic excellence.
              </p>
              <Link 
                to="/login"
                className="bg-white text-black font-bold px-12 py-6 rounded-2xl shadow-2xl hover:scale-105 transition-all text-xl inline-flex items-center gap-3"
              >
                Get Started for Free
                <ArrowRight className="w-6 h-6" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-cyan-500/20 border border-cyan-500/30">
                <img 
                  src="https://api.dicebear.com/7.x/bottts/svg?seed=StuddyBuddy&backgroundColor=0ea5e9&radius=10" 
                  alt="StuddyBuddy Logo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-bold text-lg tracking-tight">StuddyBuddy</span>
            </div>
            <p className="text-white/40 text-sm font-medium">© 2026 StuddyBuddy. All rights reserved.</p>
            <div className="flex items-center gap-8 text-sm font-medium text-white/40">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
