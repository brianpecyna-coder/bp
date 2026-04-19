import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Shield, CreditCard, PiggyBank, Banknote } from 'lucide-react';
import { cashAccounts } from '../../data/mockData';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const typeIcon = {
  emergency: Shield,
  checking: CreditCard,
  savings: PiggyBank,
  money_market: Banknote,
};

const typeColor = {
  emergency: { bg: 'bg-amber-400/10', text: 'text-amber-400', bar: '#f59e0b' },
  checking: { bg: 'bg-sky-400/10', text: 'text-sky-400', bar: '#38bdf8' },
  savings: { bg: 'bg-emerald-400/10', text: 'text-emerald-400', bar: '#34d399' },
  money_market: { bg: 'bg-violet-400/10', text: 'text-violet-400', bar: '#a78bfa' },
};

const monthlyHistory = [
  { month: 'Oct', balance: 88000 },
  { month: 'Nov', balance: 91000 },
  { month: 'Dec', balance: 94500 },
  { month: 'Jan', balance: 92000 },
  { month: 'Feb', balance: 98000 },
  { month: 'Mar', balance: 104000 },
  { month: 'Apr', balance: 105550 },
];

export default function CashSavings() {
  const total = cashAccounts.reduce((s, a) => s + a.balance, 0);
  const monthlyInterest = cashAccounts.reduce((s, a) => s + (a.monthlyChange && a.monthlyChange > 0 ? a.monthlyChange : 0), 0);

  return (
    <div>
      <Header title="Cash & Savings" subtitle="Liquid accounts, emergency fund, and savings" />

      {/* Total */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-xs mb-1">Total Liquid Assets</p>
          <p className="text-3xl font-bold text-white mb-2">{fmt(total)}</p>
          <p className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp size={12} />
            +{fmt(monthlyInterest)}/mo in interest
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Emergency fund coverage</span>
              <span className="text-emerald-400 font-medium">6.2 months</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '100%' }} />
            </div>
            <p className="text-xs text-slate-500">Recommended: 3–6 months ✓</p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400 mb-3">Balance Trend (6 months)</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyHistory} barSize={28}>
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [fmt(Number(v)), 'Balance']}
                />
                <Bar dataKey="balance" radius={[4, 4, 0, 0]}>
                  {monthlyHistory.map((_, i) => (
                    <Cell key={i} fill={i === monthlyHistory.length - 1 ? '#6366f1' : '#334155'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Account Cards */}
      <h3 className="text-sm font-semibold text-white mb-3">Accounts</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {cashAccounts.map((account) => {
          const Icon = typeIcon[account.type];
          const colors = typeColor[account.type];
          const pct = (account.balance / total) * 100;

          return (
            <div key={account.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`${colors.bg} p-2.5 rounded-xl`}>
                    <Icon size={18} className={colors.text} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{account.name}</p>
                    <p className="text-xs text-slate-500">{account.institution}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">{fmt(account.balance)}</p>
                  {account.apy !== undefined && (
                    <p className="text-xs text-slate-400">{account.apy}% APY</p>
                  )}
                </div>
              </div>

              <div className="w-full bg-slate-800 rounded-full h-1 mb-3">
                <div
                  className="h-1 rounded-full transition-all"
                  style={{ width: `${pct}%`, background: colors.bar }}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{pct.toFixed(1)}% of total</span>
                {account.monthlyChange !== undefined && (
                  <span
                    className={`text-xs flex items-center gap-1 ${
                      account.monthlyChange >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {account.monthlyChange >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {account.monthlyChange >= 0 ? '+' : ''}
                    {fmt(account.monthlyChange)} this month
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
