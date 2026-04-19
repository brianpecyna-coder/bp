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
import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { holdings as mockHoldings, portfolioHistory } from '../../data/mockData';
import { useFinance } from '../../context/FinanceContext';
import PlaidConnect from '../plaid/PlaidConnect';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;

// Map Plaid security types to display categories
function plaidTypeToCategory(type: string | null, ticker: string | null): string {
  if (!type) return 'other';
  const t = type.toLowerCase();
  if (t === 'etf' || t === 'equity') {
    if (ticker && ['bnd', 'tlt', 'ief', 'shy', 'agg'].includes(ticker.toLowerCase())) return 'bonds';
    if (ticker && ['vnq', 'schh', 'iqlt'].includes(ticker.toLowerCase())) return 'reits';
    return 'us_stocks';
  }
  if (t === 'mutual fund') return 'us_stocks';
  if (t === 'fixed income') return 'bonds';
  if (t === 'cryptocurrency') return 'crypto';
  if (t === 'cash') return 'cash';
  return 'us_stocks';
}

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  us_stocks: { label: 'Stocks / ETFs', color: '#6366f1' },
  intl_stocks: { label: 'Intl Stocks', color: '#22d3ee' },
  bonds: { label: 'Bonds', color: '#a78bfa' },
  reits: { label: 'REITs', color: '#34d399' },
  crypto: { label: 'Crypto', color: '#f59e0b' },
  cash: { label: 'Cash', color: '#64748b' },
  other: { label: 'Other', color: '#94a3b8' },
};

export default function Investments() {
  const { holdings: plaidHoldings, securities, isDemo, loading } = useFinance();

  // Build display holdings from Plaid data or fall back to mock
  const displayHoldings = isDemo
    ? mockHoldings.map((h) => ({
        id: h.id,
        symbol: h.symbol,
        name: h.name,
        category: h.category,
        value: h.value,
        costBasis: h.costBasis,
        shares: h.shares,
        pricePerShare: h.pricePerShare,
        dayChange: h.dayChange,
        dayChangePct: h.dayChangePct,
      }))
    : plaidHoldings.map((h) => {
        const sec = securities.find((s) => s.security_id === h.security_id);
        const value = h.institution_value;
        const costBasis = h.cost_basis != null ? h.cost_basis * h.quantity : value;
        const category = plaidTypeToCategory(sec?.type ?? null, sec?.ticker_symbol ?? null);
        return {
          id: h.security_id + h.account_id,
          symbol: sec?.ticker_symbol ?? '—',
          name: sec?.name ?? 'Unknown Security',
          category,
          value,
          costBasis,
          shares: h.quantity,
          pricePerShare: sec?.close_price ?? undefined,
          dayChange: undefined as number | undefined,
          dayChangePct: undefined as number | undefined,
        };
      });

  const totalValue = displayHoldings.reduce((s, h) => s + h.value, 0);
  const totalCostBasis = displayHoldings.reduce((s, h) => s + h.costBasis, 0);
  const totalGain = totalValue - totalCostBasis;
  const totalGainPct = totalCostBasis > 0 ? (totalGain / totalCostBasis) * 100 : 0;
  const dayChange = isDemo ? displayHoldings.reduce((s, h) => s + (h.dayChange ?? 0), 0) : null;

  // Aggregate by category for pie chart
  const categoryTotals = Object.entries(CATEGORY_META)
    .map(([key, meta]) => ({
      name: meta.label,
      value: displayHoldings.filter((h) => h.category === key).reduce((s, h) => s + h.value, 0),
      color: meta.color,
    }))
    .filter((c) => c.value > 0);

  return (
    <div>
      <Header title="Investments" subtitle="Portfolio performance and holdings breakdown" />

      <div className="mb-6">
        <PlaidConnect />
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
          <Loader2 size={14} className="animate-spin" /> Loading investment data…
        </div>
      )}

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
            value: dayChange !== null ? fmt(dayChange) : '—',
            sub: isDemo ? 'all positions' : 'not available',
            color: dayChange !== null ? (dayChange >= 0 ? 'text-emerald-400' : 'text-red-400') : 'text-slate-400',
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
          <p className="text-sm font-semibold text-white mb-4">
            {isDemo ? 'Portfolio Value (6 months — demo)' : 'Portfolio Value (live snapshot)'}
          </p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={isDemo ? portfolioHistory : [{ date: 'Now', value: totalValue }]}>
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
                  {totalValue > 0 ? ((c.value / totalValue) * 100).toFixed(1) : '0'}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Holdings</h3>
          {isDemo && <span className="text-xs text-amber-400">Demo data</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                {['Symbol', 'Name', 'Category', 'Shares', 'Price', 'Value', 'Gain/Loss', "Today's Chg"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {displayHoldings.map((h) => {
                const gain = h.value - h.costBasis;
                const gainPct = h.costBasis > 0 ? (gain / h.costBasis) * 100 : 0;
                const meta = CATEGORY_META[h.category] ?? CATEGORY_META.other;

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
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {h.shares != null ? h.shares.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '—'}
                    </td>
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
                      {h.dayChange != null ? (
                        <span className={`text-xs flex items-center gap-1 ${h.dayChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {h.dayChange >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                          {fmt(h.dayChange)} ({fmtPct(h.dayChangePct ?? 0)})
                        </span>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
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
