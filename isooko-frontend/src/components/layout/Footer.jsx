import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.includes('@')) { toast.error('Enter a valid email address'); return; }
    toast.success('Subscribed! Thank you for joining Isooko News.');
    setEmail('');
  };

  return (
    <footer className="bg-gray-950 text-gray-400">
      {/* Newsletter Banner */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-white text-xl font-bold mb-1">The Isooko Daily Brief</h3>
              <p className="text-gray-400 text-sm">Top stories, curated for you, delivered every morning.</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2 w-full max-w-md">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary-500"
                required
              />
              <button type="submit" className="px-5 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-sm">I</span>
              </div>
              <span className="text-white font-black text-lg">isooko</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Delivering breaking news, in-depth analysis, and stories that matter from across Africa and the world.
            </p>
            <div className="flex gap-3">
              {[
                { icon: 'X', href: '#' },
                { icon: 'f', href: '#' },
                { icon: 'in', href: '#' },
                { icon: '▶', href: '#' },
              ].map(({ icon, href }) => (
                <a
                  key={icon}
                  href={href}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-800 text-gray-400 hover:bg-primary-600 hover:text-white transition-colors text-xs font-bold"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Sections */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Sections</h4>
            <ul className="space-y-2.5">
              {['World', 'Technology', 'Business', 'Sports', 'Health', 'Politics', 'Science', 'Entertainment'].map(s => (
                <li key={s}>
                  <Link to={`/category/${s.toLowerCase()}`} className="text-sm hover:text-white hover:translate-x-1 inline-block transition-all">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'Our Team', to: '/team' },
                { label: 'Careers', to: '/careers' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Advertise', to: '/advertise' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-white hover:translate-x-1 inline-block transition-all">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Service', to: '/terms' },
                { label: 'Cookie Policy', to: '/cookies' },
                { label: 'Accessibility', to: '/accessibility' },
                { label: 'Ethics Policy', to: '/ethics' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-white hover:translate-x-1 inline-block transition-all">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} Isooko News Hub. All rights reserved.</p>
          <p>Made with ❤️ for African stories</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
