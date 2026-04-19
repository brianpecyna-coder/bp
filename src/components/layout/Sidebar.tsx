import type { Section } from '../../types';
import {
  LayoutDashboard,
  Landmark,
  Users,
  TrendingUp,
  Building2,
} from 'lucide-react';

interface SidebarProps {
  active: Section;
  onNavigate: (s: Section) => void;
}

const navItems: { id: Section; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'cash', label: 'Cash Savings', icon: Landmark },
  { id: 'kids', label: "Kids' Finances", icon: Users },
  { id: 'investments', label: 'Investments', icon: TrendingUp },
  { id: 'realestate', label: 'Real Estate', icon: Building2 },
];

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="fixed top-0 left-0 h-full w-56 bg-slate-900 border-r border-slate-800 flex flex-col z-20">
      <div className="px-5 py-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">F</div>
          <span className="font-semibold text-white text-sm">FinanceHub</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active === id
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800">
        <p className="text-xs text-slate-500">Last synced</p>
        <p className="text-xs text-slate-400 mt-0.5">Apr 19, 2026 · 9:42 AM</p>
      </div>
    </aside>
  );
}
