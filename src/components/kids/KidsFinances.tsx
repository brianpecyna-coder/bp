import { useState } from 'react';
import { TrendingUp, GraduationCap, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { children } from '../../data/mockData';
import type { Child } from '../../types';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

function ChildCard({ child, selected, onClick }: { child: Child; selected: boolean; onClick: () => void }) {
  const totalSavings = child.accounts.savings + (child.accounts.plan529 ?? 0) + (child.accounts.rothIra ?? 0);
  const goalPct = Math.min((totalSavings / child.savingsGoal) * 100, 100);

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-slate-900 border rounded-xl p-4 transition-all ${
        selected ? 'border-indigo-500 ring-1 ring-indigo-500/30' : 'border-slate-800 hover:border-slate-600'
      }`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold">
          {child.avatar}
        </div>
        <div>
          <p className="font-semibold text-white text-sm">{child.name}</p>
          <p className="text-xs text-slate-400">Age {child.age}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm font-bold text-white">{fmt(totalSavings)}</p>
          <p className="text-xs text-slate-500">total saved</p>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-slate-400">
          <span>College goal progress</span>
          <span className="text-indigo-400">{goalPct.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500">Goal: {fmt(child.savingsGoal)}</p>
      </div>
    </button>
  );
}

function ChildDetail({ child }: { child: Child }) {
  const totalSavings = child.accounts.savings + (child.accounts.plan529 ?? 0) + (child.accounts.rothIra ?? 0);

  const accountRows = [
    { label: 'Savings Account', value: child.accounts.savings, icon: PiggyBank, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    ...(child.accounts.plan529 ? [{ label: '529 College Plan', value: child.accounts.plan529, icon: GraduationCap, color: 'text-indigo-400', bg: 'bg-indigo-400/10' }] : []),
    ...(child.accounts.rothIra ? [{ label: 'Roth IRA', value: child.accounts.rothIra, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-400/10' }] : []),
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg">
          {child.avatar}
        </div>
        <div>
          <h3 className="font-semibold text-white">{child.name}'s Finances</h3>
          <p className="text-xs text-slate-400">Age {child.age} · Total: {fmt(totalSavings)}</p>
        </div>
      </div>

      {/* Accounts */}
      <div>
        <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Accounts</p>
        <div className="space-y-2">
          {accountRows.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
              <div className={`${bg} p-2 rounded-lg`}>
                <Icon size={14} className={color} />
              </div>
              <span className="text-sm text-slate-300 flex-1">{label}</span>
              <span className="text-sm font-semibold text-white">{fmt(value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Allowance */}
      <div>
        <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Allowance</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-800/50 rounded-lg">
            <p className="text-xs text-slate-400 mb-1">Monthly</p>
            <p className="text-sm font-bold text-white">{fmt(child.accounts.allowanceMonthly)}</p>
          </div>
          <div className="p-3 bg-slate-800/50 rounded-lg">
            <p className="text-xs text-slate-400 mb-1">Saved This Year</p>
            <p className="text-sm font-bold text-emerald-400">{fmt(child.accounts.allowanceSaved)}</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Recent Activity</p>
        <div className="space-y-1.5">
          {child.transactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between py-1.5 border-b border-slate-800/70 last:border-0">
              <div className="flex items-center gap-2">
                {tx.type === 'credit' ? (
                  <ArrowUpRight size={14} className="text-emerald-400" />
                ) : (
                  <ArrowDownRight size={14} className="text-red-400" />
                )}
                <div>
                  <p className="text-xs text-slate-300">{tx.description}</p>
                  <p className="text-xs text-slate-500">{tx.date}</p>
                </div>
              </div>
              <span className={`text-xs font-medium ${tx.type === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                {tx.type === 'credit' ? '+' : '-'}{fmt(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function KidsFinances() {
  const [selected, setSelected] = useState(children[0].id);
  const selectedChild = children.find((c) => c.id === selected)!;

  const totalKids = children.reduce(
    (s, c) => s + c.accounts.savings + (c.accounts.plan529 ?? 0) + (c.accounts.rothIra ?? 0),
    0
  );
  const total529 = children.reduce((s, c) => s + (c.accounts.plan529 ?? 0), 0);
  const totalMonthlyAllowance = children.reduce((s, c) => s + c.accounts.allowanceMonthly, 0);

  return (
    <div>
      <Header title="Kids' Finances" subtitle="College savings, allowances, and spending tracking" />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Kids Accounts', value: fmt(totalKids), sub: 'across all children' },
          { label: '529 College Savings', value: fmt(total529), sub: 'tax-advantaged' },
          { label: 'Monthly Allowances', value: fmt(totalMonthlyAllowance), sub: 'combined' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">{label}</p>
            <p className="text-lg font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Child selector */}
        <div className="lg:col-span-2 space-y-3">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Select Child</p>
          {children.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              selected={selected === child.id}
              onClick={() => setSelected(child.id)}
            />
          ))}
        </div>

        {/* Child detail */}
        <div className="lg:col-span-3">
          <ChildDetail child={selectedChild} />
        </div>
      </div>
    </div>
  );
}
