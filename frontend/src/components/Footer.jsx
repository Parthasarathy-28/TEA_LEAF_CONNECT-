import React from 'react';
import { Leaf, ShieldCheck, MapPin, Phone, Mail, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-8 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-tea-600 flex items-center justify-center text-white">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                TeaLeaf<span className="text-tea-400 font-light">Connect</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              India's premier direct tea marketplace empowering smallholder tea farmers with digital price discovery, weather tools, and direct factory procurement.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Tea Board Compliant Trade Framework</span>
            </div>
          </div>

          {/* Tea Districts */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wider uppercase">Major Tea Districts</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center space-x-2 hover:text-white transition">
                <MapPin className="w-3.5 h-3.5 text-tea-500" />
                <span>Dibrugarh & Tinsukia (Assam)</span>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition">
                <MapPin className="w-3.5 h-3.5 text-tea-500" />
                <span>Darjeeling & Terai (West Bengal)</span>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition">
                <MapPin className="w-3.5 h-3.5 text-tea-500" />
                <span>Nilgiris & Coonoor (Tamil Nadu)</span>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition">
                <MapPin className="w-3.5 h-3.5 text-tea-500" />
                <span>Munnar & Idukki (Kerala)</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wider uppercase">Platform & Services</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#marketplace" className="hover:text-white transition">Tea Lot Marketplace</a></li>
              <li><a href="#prices" className="hover:text-white transition">District Auction Prices</a></li>
              <li><a href="#weather" className="hover:text-white transition">Agronomy & Weather Advisory</a></li>
              <li><a href="#government" className="hover:text-white transition">Govt Tea Schemes & Subsidies</a></li>
              <li><a href="#compliance" className="hover:text-white transition">Buyer Verification & Quality Standards</a></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wider uppercase">Kishan Helpline & Support</h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-tea-400" />
                <span>Toll Free: 1800-TEA-LEAF (1800-832-5323)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-tea-400" />
                <span>support@tealeafconnect.org</span>
              </div>
              <p className="text-[11px] text-slate-500 pt-2">
                Available 24/7 in Assamese, Bengali, Tamil, Hindi, and English.
              </p>
            </div>
          </div>

        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 TeaLeaf Connect Digital Platform. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Trade</span>
            <span className="hover:text-slate-400 cursor-pointer">Fair Trade Mandate</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
