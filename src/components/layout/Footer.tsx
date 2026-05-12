'use client';
import Link from 'next/link';
import { Heart, Github, Mail, ExternalLink, Activity } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-white/10">
      <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" fill="white" />
              </div>
              <span className="font-display font-bold text-base text-white">
                Cardiac<span className="text-amber-400">Guard</span> AI
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Multimodal AI-based early cardiac instability detection using wearable sensors.
              Final Year Engineering Project.
            </p>
            <div className="flex items-center gap-3">
              <a href="https://physionet.org" target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <ExternalLink className="w-4 h-4" />
              </a>
              <a href="mailto:cardiacguard@research.edu"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <Mail className="w-4 h-4" />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Pages</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/', label: 'Home' },
                { href: '/about', label: 'About Project' },
                { href: '/architecture', label: 'Architecture' },
                { href: '/dashboard', label: 'Live Dashboard' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Features</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/ai-detection', label: 'AI Detection' },
                { href: '/research', label: 'Research' },
                { href: '/chatbot', label: 'AI Chatbot' },
                { href: '/contact', label: 'Contact' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech stack */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Tech Stack</h4>
            <ul className="space-y-2">
              {['ESP32 + MAX30102', 'Next.js 14', 'TailwindCSS', 'Framer Motion', 'Python ML', 'PTB-XL + MIT-BIH Data'].map(t => (
                <li key={t} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  <span className="text-xs text-gray-400">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <Heart className="w-3 h-3 text-red-400" fill="currentColor" />
            Built for Final Year Project — Multimodal AI Cardiac Monitoring
          </p>
          <p className="text-xs text-gray-500">
            <span className="text-gray-600">⚠️ Not for clinical diagnosis. Research purpose only.</span>
          </p>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Activity className="w-3.5 h-3.5 text-green-400" />
            <span>Data: PhysioNet PTB-XL & MIT-BIH</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
