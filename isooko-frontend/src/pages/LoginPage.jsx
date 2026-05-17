import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally { setLoading(false); }
  };

  const fillDemo = (email) => setForm({ email, password: 'Admin@123' });

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col lg:flex-row">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-5/12 bg-navy-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.25)_0%,_transparent_60%)]" />
        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">I</span>
          </div>
          <div>
            <span className="text-white font-display font-bold text-2xl">isooko</span>
            <span className="block text-cyan-400 text-[10px] font-semibold uppercase tracking-widest">News Hub</span>
          </div>
        </Link>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-white font-display font-bold text-3xl leading-tight mb-4">
              Trusted journalism.<br />Independent reporting.
            </h2>
            <p className="text-neutral-400 text-base leading-relaxed">
              Sign in to bookmark articles, join the conversation, and personalise your news experience.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: '📰', text: 'Save articles to read later' },
              { icon: '💬', text: 'Comment on stories' },
              { icon: '🔔', text: 'Get personalised news alerts' },
              { icon: '📧', text: 'Receive our daily briefing' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="w-8 h-8 bg-navy-800 rounded-lg flex items-center justify-center text-sm">{icon}</span>
                <span className="text-neutral-300 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-neutral-600 text-xs relative z-10">
          © {new Date().getFullYear()} Isooko News Hub · All rights reserved
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-sm">I</span>
            </div>
            <span className="text-navy-900 font-display font-bold text-xl">isooko</span>
          </Link>

          <h1 className="font-display font-bold text-navy-900 text-2xl md:text-3xl mb-1">Sign in</h1>
          <p className="text-neutral-500 text-sm mb-8">
            Don't have an account? <Link to="/register" className="text-primary-600 font-semibold hover:underline">Create one free</Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Email address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handle}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="input-field pl-11"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-navy-800">Password</label>
                <a href="#" className="text-xs text-primary-600 hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                >
                  {showPass ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary btn-lg justify-center"
            >
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in…</span>
              ) : (
                <span className="flex items-center gap-2">Sign In <FiArrowRight size={16} /></span>
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 p-4 rounded-xl bg-primary-50 border border-primary-100">
            <p className="text-primary-800 text-xs font-bold uppercase tracking-wide mb-3">Demo Accounts</p>
            <div className="space-y-2">
              {[
                { label: 'Admin',  email: 'admin@isooko.com' },
                { label: 'Author', email: 'sarah@isooko.com' },
                { label: 'Author', email: 'james@isooko.com' },
              ].map(({ label, email }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => fillDemo(email)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-primary-100 hover:border-primary-300 transition-colors text-sm"
                >
                  <div className="text-left">
                    <span className="font-semibold text-navy-800">{label}</span>
                    <span className="text-neutral-500 ml-2 text-xs">{email}</span>
                  </div>
                  <span className="text-primary-600 text-xs font-medium">Use</span>
                </button>
              ))}
            </div>
            <p className="text-primary-600 text-xs mt-2">Password: <code className="bg-primary-100 px-1 rounded">Admin@123</code></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
