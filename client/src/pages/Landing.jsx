import { Link } from 'react-router-dom';
import {
  Zap, CheckCircle, Users, BarChart3, ArrowRight, Star,
  Shield, Clock, TrendingUp, ChevronRight
} from 'lucide-react';

const features = [
  { icon: CheckCircle, title: 'Smart Task Management', desc: 'Drag-and-drop Kanban, priorities, due dates, and real-time status updates.', color: 'text-emerald-600 bg-emerald-100' },
  { icon: Users, title: 'Team Collaboration', desc: 'Assign tasks, manage roles, share projects, and keep everyone aligned.', color: 'text-blue-600 bg-blue-100' },
  { icon: BarChart3, title: 'Progress Analytics', desc: 'Beautiful charts, completion rates, overdue tracking, and team insights.', color: 'text-purple-600 bg-purple-100' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Admins control everything. Members focus on their assigned work.', color: 'text-rose-600 bg-rose-100' },
  { icon: Clock, title: 'Deadline Tracking', desc: 'Never miss a deadline with smart alerts and overdue task detection.', color: 'text-amber-600 bg-amber-100' },
  { icon: TrendingUp, title: 'Real-Time Updates', desc: 'Socket.io powered live updates keep your team in sync instantly.', color: 'text-indigo-600 bg-indigo-100' },
];

const stats = [
  { value: '10K+', label: 'Tasks Completed' },
  { value: '500+', label: 'Teams Active' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9★', label: 'User Rating' },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-slate-600">Sign in</Link>
            <Link to="/register" className="btn-primary">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-60" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-100 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl opacity-60" />
        
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-8">
            <Star size={12} className="fill-current" />
            Trusted by 500+ teams worldwide
          </div>
          
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            The Modern Way to{' '}
            <span className="text-gradient">Manage Your Team</span>
          </h1>
          
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            TaskFlow brings together project management, task tracking, and team collaboration in one beautiful, fast platform. Built for teams that move fast.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/register" className="btn-primary px-8 py-3 text-base shadow-lg shadow-indigo-200">
              Start for Free
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary px-8 py-3 text-base">
              View Demo
              <ChevronRight size={18} />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-extrabold text-slate-900">{s.value}</div>
                <div className="text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything your team needs</h2>
            <p className="text-slate-500 max-w-xl mx-auto">From planning to delivery, TaskFlow has all the tools to keep your projects on track.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card-hover p-6">
                <div className={`w-11 h-11 rounded-2xl ${color} flex items-center justify-center mb-4`}>
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to boost your team's productivity?</h2>
          <p className="text-indigo-200 mb-8">Join thousands of teams already using TaskFlow to ship faster.</p>
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-indigo-700 font-semibold rounded-xl hover:bg-indigo-50 transition-colors shadow-xl">
            Get Started — It's Free
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Zap size={12} className="text-white" />
            </div>
            <span className="text-white font-semibold">TaskFlow</span>
          </div>
          <p>© 2024 TaskFlow. Built for teams who move fast.</p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            <Link to="/register" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
