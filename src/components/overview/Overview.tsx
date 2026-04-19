import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Home, PiggyBank, Users, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react';
import { cashAccounts, children, holdings as mockHoldings, properties } from '../../data/mockData';
import { useFinance } from '../../context/FinanceContext';
import PlaidConnect from '../plaid/PlaidConnect';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const netWorthHistory = [
  { month: 'Oct', value: 820000 },
  { month: 'Nov', value: 845000 },
  { month: 'Dec', value: 862000 },
  { month: 'Jan', value: 858000 },
  { month: 'Feb', value: 878000 },
  { month: 'Mar', value: 901000 },
  { month: 'Apr', value: 921550 },
];

const COLORS = ['#6366f1', '#22d3ee', '#a78bfa', '#34d399'];

export default function Overview() {
  const { accounts, holdings: plaidHoldings, transactions, isDemo, loading } = useFinance();

  // Cash: real depository balances or mock
  const totalCash = isDemo
    ? cashAccounts.reduce((s, a) => s + a.balance, 0)
    : accounts.filter((a) => a.type === 'depository').reduce((s, a) => s + (a.balances.current ?? 0), 0);

  // Investments: real holdings or mock
  const totalInvestments = isDemo
    ? mockHoldings.reduce((s, h) => s + h.value, 0)
    : plaidHoldings.reduce((s, h) => s + h.institution_value, 0);

  // Kids + Real estate always manual for now
  const totalKids = children.reduce(
    (s, c) => s + c.accounts.savings + (c.accounts.plan529 ?? 0) + (c.accounts.rothIra ?? 0),
    0
  );
  const totalRealEstateEquity = properties.reduce((s, p) => s + (p.currentValue - p.mortgageBalance), 0);
  const netWorth = totalCash + totalKids + totalInvestments + totalRealEstateEquity;

  const allocationData = [
    { name: 'Cash', value: totalCash },
    { name: 'Investments', value: totalInvestments },
    { name: 'Real Estate', value: totalRealEstateEquity },
    { name: "Kids'", value: totalKids },
  ];

  // Recent transactions (real or mock)
  const recentTx = isDemo
    ? children.flatMap((c) => c.transactions).slice(0, 6)
    : transactions.slice(0, 8).map((t) => ({
        id: t.transaction_id,
        date: t.date,
        description: t.name,
        amount: Math.abs(t.amount),
        type: t.amount < 0 ? 'credit' : ('debit' as 'credit' | 'debit'),
      }));

  return (
    <div>
      <Header title="Financial Overview" subtitle="Your complete financial picture at a glance" />

      <div className="mb-6">
        <PlaidConnect />
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
          <Loader2 size={14} className="animate-spin" /> Syncing live data…
        </div>
      )}

      {/* Net Worth Hero */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-indigo-700/30 rounded-2xl p-6 mb-6">
        <p className="text-slate-400 text-sm mb-1">
          Total Net Worth {isDemo && <span className="text-amber-400">(demo data)</span>}
        </p>
        <div className="flex items-end gap-4 mb-4">
          <span className="text-4xl font-bold text-white">{fmt(netWorth)}</span>
          {isDemo && (
            <span className="flex items-center gap-1 text-emerald-400 text-sm pb-1">
              <TrendingUp size={14} />
              +$20,550 (2.28%) this month
            </span>
          )}
        </div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={isDemo ? netWorthHistory : [{ month: 'Now', value: netWorth }]}>
              <defs>
                <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                formatter={(v) => [fmt(Number(v)), 'Net Worth']}
              />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#nwGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Cash & Savings', value: totalCash, icon: PiggyBank, color: 'text-cyan-400', bg: 'bg-cyan-400/10', live: !isDemo },
          { label: 'Investments', value: totalInvestments, icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-400/10', live: !isDemo },
          { label: 'Real Estate Equity', value: totalRealEstateEquity, icon: Home, color: 'text-emerald-400', bg: 'bg-emerald-400/10', live: false },
          { label: "Kids' Accounts", value: totalKids, icon: Users, color: 'text-violet-400', bg: 'bg-violet-400/10', live: false },
        ].map(({ label, value, icon: Icon, color, bg, live }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-400 text-xs font-medium">{label}</p>
              <div className={`${bg} p-1.5 rounded-lg`}>
                <Icon size={14} className={color} />
              </div>
            </div>
            <p className="text-lg font-bold text-white">{fmt(value)}</p>
            <p className="text-xs mt-1 text-slate-500">
              {live ? <span className="text-emerald-400">● live</span> : 'manual'}
            </p>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Allocation */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Asset Allocation</h3>
          <div className="flex items-center gap-6">
            <PieChart width={140} height={140}>
              <Pie data={allocationData} cx={65} cy={65} innerRadius={45} outerRadius={65} dataKey="value" paddingAngle={2}>
                {allocationData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
            <div className="space-y-2.5 flex-1">
              {allocationData.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                    <span className="text-xs text-slate-400">{d.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-white">{fmt(d.value)}</span>
                    <span className="text-xs text-slate-500 ml-1">
                      ({netWorth > 0 ? ((d.value / netWorth) * 100).toFixed(1) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">
            Recent Transactions
            {isDemo && <span className="text-xs font-normal text-amber-400 ml-2">demo</span>}
          </h3>
          <div className="space-y-1">
            {recentTx.length === 0 ? (
              <p className="text-xs text-slate-500">Connect a bank account to see transactions.</p>
            ) : (
              (recentTx as Array<{ id: string; date: string; description: string; amount: number; type: 'credit' | 'debit' }>).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-1.5 border-b border-slate-800/60 last:border-0">
                  <div className="flex items-center gap-2 min-w-0">
                    {tx.type === 'credit' ? (
                      <ArrowUpRight size={13} className="text-emerald-400 flex-shrink-0" />
                    ) : (
                      <ArrowDownRight size={13} className="text-red-400 flex-shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs text-slate-300 truncate">{tx.description}</p>
                      <p className="text-xs text-slate-500">{tx.date}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium flex-shrink-0 ml-3 ${tx.type === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tx.type === 'credit' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
