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
import { TrendingUp, TrendingDown } from 'lucide-react';
import { holdings, portfolioHistory } from '../../data/mockData';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  us_stocks: { label: 'US Stocks', color: '#6366f1' },
  intl_stocks: { label: 'Intl Stocks', color: '#22d3ee' },
  bonds: { label: 'Bonds', color: '#a78bfa' },
  reits: { label: 'REITs', color: '#34d399' },
  crypto: { label: 'Crypto', color: '#f59e0b' },
};

export default function Investments() {
  const totalValue = holdings.reduce((s, h) => s + h.value, 0);
  const totalCostBasis = holdings.reduce((s, h) => s + h.costBasis, 0);
  const totalGain = totalValue - totalCostBasis;
  const totalGainPct = (totalGain / totalCostBasis) * 100;
  const dayChange = holdings.reduce((s, h) => s + (h.dayChange ?? 0), 0);

  const categoryTotals = Object.entries(CATEGORY_META).map(([key, meta]) => ({
    name: meta.label,
    value: holdings.filter((h) => h.category === key).reduce((s, h) => s + h.value, 0),
    color: meta.color,
  })).filter((c) => c.value > 0);

  return (
    <div>
      <Header title="Investments" subtitle="Portfolio performance and holdings breakdown" />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Portfolio Value', value: fmt(totalValue), sub: 'as of today', color: 'text-white' },
          {
            label: 'Total Gain/Loss',
            value: fmt(totalGain),
            sub: fmtPct(totalGainPct),
            color: totalGain >= 0 ? 'text-emerald-400' : 'text-red-400',
          },
          {
            label: "Today's Change",
            value: fmt(dayChange),
            sub: 'all positions',
            color: dayChange >= 0 ? 'text-emerald-400' : 'text-red-400',
          },
          { label: 'Cost Basis', value: fmt(totalCostBasis), sub: 'total invested', color: 'text-slate-300' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">{label}</p>
            <p className={`text-lg font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm font-semibold text-white mb-4">Portfolio Value (6 months)</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={portfolioHistory}>
                <defs>
                  <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [fmt(Number(v)), 'Value']}
                />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#invGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Allocation Pie */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-sm font-semibold text-white mb-3">Allocation</p>
          <PieChart width={200} height={160} style={{ margin: '0 auto' }}>
            <Pie data={categoryTotals} cx={95} cy={75} innerRadius={50} outerRadius={70} dataKey="value" paddingAngle={2}>
              {categoryTotals.map((c, i) => (
                <Cell key={i} fill={c.color} />
              ))}
            </Pie>
          </PieChart>
          <div className="space-y-2 mt-2">
            {categoryTotals.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-xs text-slate-400">{c.name}</span>
                </div>
                <span className="text-xs text-slate-300">
                  {((c.value / totalValue) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white">Holdings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                {['Symbol', 'Name', 'Category', 'Shares', 'Price', 'Value', 'Gain/Loss', "Today's Change"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {holdings.map((h) => {
                const gain = h.value - h.costBasis;
                const gainPct = (gain / h.costBasis) * 100;
                const meta = CATEGORY_META[h.category];

                return (
                  <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold text-white">{h.symbol}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-300 max-w-[160px] truncate">{h.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: meta.color + '20', color: meta.color }}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-400">{h.shares?.toLocaleString() ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {h.pricePerShare ? `$${h.pricePerShare.toFixed(2)}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-white">{fmt(h.value)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${gain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {fmt(gain)} ({fmtPct(gainPct)})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs flex items-center gap-1 ${
                          (h.dayChange ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {(h.dayChange ?? 0) >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {fmt(h.dayChange ?? 0)} ({fmtPct(h.dayChangePct ?? 0)})
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
