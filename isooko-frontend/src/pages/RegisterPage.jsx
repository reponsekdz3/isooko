import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiFileText, FiArrowRight, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]         = useState({ username: '', email: '', full_name: '', password: '', confirmPassword: '', bio: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const passwordStrength = (p) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };

  const strength = passwordStrength(form.password);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-neutral-300', 'bg-sky-400', 'bg-teal-500', 'bg-primary-600'][strength];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.full_name || !form.password) {
      toast.error('Please fill in all required fields'); return;
    }
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await register({ username: form.username, email: form.email, full_name: form.full_name, password: form.password, bio: form.bio });
      toast.success('Account created! Welcome to Isooko.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col lg:flex-row">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-navy-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(37,99,235,0.25)_0%,_transparent_60%)]" />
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
              Join Africa's most trusted news community.
            </h2>
            <p className="text-neutral-400 leading-relaxed">
              Free account. Unlimited access. Stories that shape the world.
            </p>
          </div>
          <div className="space-y-3">
            {[
              'Bookmark and save articles',
              'Comment on any story',
              'Get personalised news feeds',
              'Receive the daily briefing',
              'Write and publish your own articles',
            ].map(t => (
              <div key={t} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
                  <FiCheck size={11} className="text-white" />
                </div>
                <span className="text-neutral-300 text-sm">{t}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-neutral-600 text-xs relative z-10">
          © {new Date().getFullYear()} Isooko News Hub
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-start justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md py-4">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-sm">I</span>
            </div>
            <span className="text-navy-900 font-display font-bold text-xl">isooko</span>
          </Link>

          <h1 className="font-display font-bold text-navy-900 text-2xl md:text-3xl mb-1">Create account</h1>
          <p className="text-neutral-500 text-sm mb-8">
            Already have an account? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full name */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Full Name *</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                <input type="text" name="full_name" value={form.full_name} onChange={handle}
                  placeholder="John Doe" className="input-field pl-11" />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Username *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-sm font-medium">@</span>
                <input type="text" name="username" value={form.username} onChange={handle}
                  placeholder="johndoe" className="input-field pl-9" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Email address *</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                <input type="email" name="email" value={form.email} onChange={handle}
                  placeholder="you@example.com" className="input-field pl-11" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Password *</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handle}
                  placeholder="Minimum 8 characters" className="input-field pl-11 pr-11" />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${i <= strength ? strengthColor : 'bg-neutral-200'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-500">Password strength: <span className="font-medium">{strengthLabel}</span></p>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Confirm Password *</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                <input type={showConf ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={handle}
                  placeholder="Repeat your password" className="input-field pl-11 pr-11" />
                <button type="button" onClick={() => setShowConf(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700">
                  {showConf ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-sky-600 text-xs mt-1">Passwords don't match</p>
              )}
            </div>

            {/* Bio (optional) */}
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1.5">Bio <span className="text-neutral-400 font-normal">(optional)</span></label>
              <div className="relative">
                <FiFileText className="absolute left-4 top-3 text-neutral-400" size={16} />
                <textarea name="bio" value={form.bio} onChange={handle}
                  placeholder="Tell us a bit about yourself..."
                  rows={2}
                  className="input-field pl-11 resize-none" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary btn-lg justify-center mt-2">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating account…</span>
              ) : (
                <span className="flex items-center gap-2">Create Account <FiArrowRight size={16} /></span>
              )}
            </button>

            <p className="text-xs text-neutral-400 text-center pt-1">
              By creating an account you agree to our{' '}
              <a href="#" className="text-primary-600 hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-primary-600 hover:underline">Privacy Policy</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
