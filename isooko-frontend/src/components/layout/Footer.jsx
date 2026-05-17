import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RiTwitterXLine, RiFacebookLine, RiInstagramLine, RiYoutubeLine, RiLinkedinLine } from 'react-icons/ri';
import { FiSend } from 'react-icons/fi';

const CATEGORIES = [
  { label: 'Politics',      slug: 'politics'      },
  { label: 'World',         slug: 'world'         },
  { label: 'Business',      slug: 'business'      },
  { label: 'Technology',    slug: 'technology'    },
  { label: 'Sports',        slug: 'sports'        },
  { label: 'Entertainment', slug: 'entertainment' },
  { label: 'Health',        slug: 'health'        },
  { label: 'Science',       slug: 'science'       },
  { label: 'Education',     slug: 'education'     },
  { label: 'Environment',   slug: 'environment'   },
  { label: 'Culture',       slug: 'culture'       },
  { label: 'Travel',        slug: 'travel'        },
];

const COMPANY = [
  { label: 'About Isooko',     href: '#' },
  { label: 'Editorial Policy', href: '#' },
  { label: 'Advertise',        href: '#' },
  { label: 'Careers',          href: '#' },
  { label: 'Contact Us',       href: '#' },
  { label: 'Press Room',       href: '#' },
];

const LEGAL = [
  { label: 'Privacy Policy',   href: '#' },
  { label: 'Terms of Service', href: '#' },
  { label: 'Cookie Policy',    href: '#' },
  { label: 'Accessibility',    href: '#' },
];

const SOCIAL = [
  { icon: RiTwitterXLine,  href: '#', label: 'X (Twitter)' },
  { icon: RiFacebookLine,  href: '#', label: 'Facebook'    },
  { icon: RiInstagramLine, href: '#', label: 'Instagram'   },
  { icon: RiYoutubeLine,   href: '#', label: 'YouTube'     },
  { icon: RiLinkedinLine,  href: '#', label: 'LinkedIn'    },
];

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.includes('@')) { toast.error('Please enter a valid email address'); return; }
    toast.success("You're subscribed! Welcome to Isooko News.");
    setEmail('');
  };

  return (
    <footer className="bg-navy-950 text-neutral-400">
      {/* Newsletter strip */}
      <div className="bg-navy-900 border-b border-navy-800">
        <div className="max-w-screen-xl mx-auto px-4 py-10 md:py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-white font-display font-bold text-xl mb-1">Stay Informed. Every Day.</h3>
              <p className="text-neutral-400 text-sm">Get the most important stories delivered to your inbox each morning.</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-3 w-full md:w-auto">
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="flex-1 md:w-72 px-4 py-2.5 rounded-lg bg-navy-800 border border-navy-700 text-white placeholder-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button type="submit" className="btn-primary flex-shrink-0 px-5 py-2.5 text-sm font-semibold">
                <FiSend size={14} /> Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="max-w-screen-xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-base">I</span>
              </div>
              <div className="leading-none">
                <span className="text-white font-display font-bold text-xl">isooko</span>
                <span className="block text-cyan-500 text-[9px] font-semibold uppercase tracking-widest mt-0.5">News Hub</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-5">
              Your trusted source for breaking news, in-depth analysis, and stories that matter — from across Africa and the world.
            </p>
            <div className="flex items-center gap-2">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} aria-label={label}
                  className="w-8 h-8 rounded-lg bg-navy-800 flex items-center justify-center text-neutral-400 hover:bg-primary-600 hover:text-white transition-colors">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Sections col 1 */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Sections</h4>
            <ul className="space-y-2.5">
              {CATEGORIES.slice(0, 6).map(c => (
                <li key={c.slug}>
                  <Link to={`/category/${c.slug}`} className="text-sm hover:text-primary-400 transition-colors">{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sections col 2 */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">More</h4>
            <ul className="space-y-2.5">
              {CATEGORIES.slice(6).map(c => (
                <li key={c.slug}>
                  <Link to={`/category/${c.slug}`} className="text-sm hover:text-primary-400 transition-colors">{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company + Legal */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Company</h4>
            <ul className="space-y-2.5 mb-6">
              {COMPANY.map(l => (
                <li key={l.label}><a href={l.href} className="text-sm hover:text-primary-400 transition-colors">{l.label}</a></li>
              ))}
            </ul>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {LEGAL.map(l => (
                <li key={l.label}><a href={l.href} className="text-sm hover:text-primary-400 transition-colors">{l.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-navy-800">
        <div className="max-w-screen-xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs">© {new Date().getFullYear()} Isooko News Hub. All rights reserved.</p>
          <p className="text-xs">Trusted journalism. Independent reporting.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
