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
import { TrendingUp, TrendingDown, Home, PiggyBank, Users } from 'lucide-react';
import { cashAccounts, children, holdings, properties } from '../../data/mockData';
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
  const totalCash = cashAccounts.reduce((s, a) => s + a.balance, 0);
  const totalKids = children.reduce(
    (s, c) => s + c.accounts.savings + (c.accounts.plan529 ?? 0) + (c.accounts.rothIra ?? 0),
    0
  );
  const totalInvestments = holdings.reduce((s, h) => s + h.value, 0);
  const totalRealEstateEquity = properties.reduce(
    (s, p) => s + (p.currentValue - p.mortgageBalance),
    0
  );
  const netWorth = totalCash + totalKids + totalInvestments + totalRealEstateEquity;

  const monthlyRentalIncome = properties
    .filter((p) => p.type === 'rental')
    .reduce((s, p) => s + (p.monthlyRent ?? 0) - (p.monthlyExpenses ?? 0) - p.monthlyPayment, 0);

  const allocationData = [
    { name: 'Cash', value: totalCash },
    { name: 'Investments', value: totalInvestments },
    { name: 'Real Estate', value: totalRealEstateEquity },
    { name: "Kids'", value: totalKids },
  ];

  const summaryCards = [
    {
      label: 'Cash & Savings',
      value: totalCash,
      icon: PiggyBank,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
      change: '+$401 this month',
      up: true,
    },
    {
      label: 'Investments',
      value: totalInvestments,
      icon: TrendingUp,
      color: 'text-indigo-400',
      bg: 'bg-indigo-400/10',
      change: '+$7,500 this month',
      up: true,
    },
    {
      label: 'Real Estate Equity',
      value: totalRealEstateEquity,
      icon: Home,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      change: '+$2,800 this month',
      up: true,
    },
    {
      label: "Kids' Accounts",
      value: totalKids,
      icon: Users,
      color: 'text-violet-400',
      bg: 'bg-violet-400/10',
      change: '+$1,200 this month',
      up: true,
    },
  ];

  return (
    <div>
      <Header title="Financial Overview" subtitle="Your complete financial picture at a glance" />

      {/* Net Worth Hero */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-indigo-700/30 rounded-2xl p-6 mb-6">
        <p className="text-slate-400 text-sm mb-1">Total Net Worth</p>
        <div className="flex items-end gap-4 mb-4">
          <span className="text-4xl font-bold text-white">{fmt(netWorth)}</span>
          <span className="flex items-center gap-1 text-emerald-400 text-sm pb-1">
            <TrendingUp size={14} />
            +$20,550 (2.28%) this month
          </span>
        </div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={netWorthHistory}>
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
        {summaryCards.map(({ label, value, icon: Icon, color, bg, change, up }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-400 text-xs font-medium">{label}</p>
              <div className={`${bg} p-1.5 rounded-lg`}>
                <Icon size={14} className={color} />
              </div>
            </div>
            <p className="text-lg font-bold text-white">{fmt(value)}</p>
            <p className={`text-xs mt-1 flex items-center gap-1 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
              {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {change}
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
                      ({((d.value / netWorth) * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cash Flow */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Monthly Cash Flow</h3>
          <div className="space-y-3">
            {[
              { label: 'Salary (net)', amount: 11200, type: 'income' },
              { label: 'Rental Income (net)', amount: monthlyRentalIncome, type: 'income' },
              { label: 'Investment Dividends', amount: 340, type: 'income' },
              { label: 'Mortgage Payments', amount: -(cashAccounts[0].balance > 0 ? 4740 : 0), type: 'expense' },
              { label: 'Living Expenses', amount: -4800, type: 'expense' },
              { label: 'Kids Allowances', amount: -240, type: 'expense' },
              { label: 'Investment Contributions', amount: -2000, type: 'savings' },
            ].map(({ label, amount, type }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{label}</span>
                <span
                  className={`text-xs font-semibold ${
                    type === 'income' ? 'text-emerald-400' : type === 'savings' ? 'text-indigo-400' : 'text-red-400'
                  }`}
                >
                  {amount >= 0 ? '+' : ''}{fmt(amount)}
                </span>
              </div>
            ))}
            <div className="border-t border-slate-700 pt-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Net Monthly Surplus</span>
              <span className="text-sm font-bold text-emerald-400">+{fmt(11200 + monthlyRentalIncome + 340 - 4740 - 4800 - 240 - 2000)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
