import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, CreditCard, PiggyBank, Banknote, Loader2 } from 'lucide-react';
import { cashAccounts as mockAccounts } from '../../data/mockData';
import { useFinance } from '../../context/FinanceContext';
import PlaidConnect from '../plaid/PlaidConnect';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const subtypeIcon: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  checking: CreditCard,
  savings: PiggyBank,
  money_market: Banknote,
  cd: Banknote,
};

const subtypeColor: Record<string, { bg: string; text: string; bar: string }> = {
  checking: { bg: 'bg-sky-400/10', text: 'text-sky-400', bar: '#38bdf8' },
  savings: { bg: 'bg-emerald-400/10', text: 'text-emerald-400', bar: '#34d399' },
  money_market: { bg: 'bg-violet-400/10', text: 'text-violet-400', bar: '#a78bfa' },
  cd: { bg: 'bg-amber-400/10', text: 'text-amber-400', bar: '#f59e0b' },
};

const fallbackColor = { bg: 'bg-indigo-400/10', text: 'text-indigo-400', bar: '#6366f1' };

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
  const { accounts: plaidAccounts, isDemo, loading, connectedItems } = useFinance();

  // Filter depository accounts from Plaid; fall back to mock in demo mode
  const depositoryAccounts = isDemo
    ? mockAccounts.map((a) => ({
        account_id: a.id,
        name: a.name,
        official_name: a.institution,
        type: 'depository',
        subtype: a.type === 'emergency' ? 'savings' : a.type,
        balances: { current: a.balance, available: a.balance, limit: null, iso_currency_code: 'USD' },
        mask: null,
        apy: a.apy,
      }))
    : plaidAccounts.filter((a) => a.type === 'depository');

  const total = depositoryAccounts.reduce((s, a) => s + (a.balances.current ?? 0), 0);
  const avgMonthlyInterest = isDemo ? 401 : null;

  // Estimate months of expenses covered (rough heuristic)
  const monthlyExpenses = 4800;
  const coverageMonths = total / monthlyExpenses;

  return (
    <div>
      <Header title="Cash & Savings" subtitle="Liquid accounts, emergency fund, and savings" />

      <div className="mb-6">
        <PlaidConnect />
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
          <Loader2 size={14} className="animate-spin" /> Loading live balances…
        </div>
      )}

      {/* Total */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-xs mb-1">Total Liquid Assets</p>
          <p className="text-3xl font-bold text-white mb-2">{fmt(total)}</p>
          {isDemo && avgMonthlyInterest !== null && (
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              <TrendingUp size={12} />
              +{fmt(avgMonthlyInterest)}/mo in interest (demo)
            </p>
          )}
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Emergency fund coverage</span>
              <span className={coverageMonths >= 3 ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                {coverageMonths.toFixed(1)} months
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full ${coverageMonths >= 3 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                style={{ width: `${Math.min((coverageMonths / 6) * 100, 100)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              Recommended: 3–6 months {coverageMonths >= 3 ? '✓' : '— below target'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400 mb-3">
            {isDemo ? 'Balance Trend — Demo Data' : 'Balance Trend (live data shows current snapshot)'}
          </p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isDemo ? monthlyHistory : [{ month: 'Now', balance: total }]} barSize={28}>
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [fmt(Number(v)), 'Balance']}
                />
                <Bar dataKey="balance" radius={[4, 4, 0, 0]}>
                  {(isDemo ? monthlyHistory : [{ month: 'Now', balance: total }]).map((_, i, arr) => (
                    <Cell key={i} fill={i === arr.length - 1 ? '#6366f1' : '#334155'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Account Cards */}
      <h3 className="text-sm font-semibold text-white mb-3">
        Accounts
        {!isDemo && (
          <span className="ml-2 text-xs font-normal text-slate-500">
            {connectedItems.map((i) => i.institution_name).join(', ')}
          </span>
        )}
      </h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {depositoryAccounts.map((account) => {
          const subtype = account.subtype ?? 'savings';
          const Icon = subtypeIcon[subtype] ?? PiggyBank;
          const colors = subtypeColor[subtype] ?? fallbackColor;
          const balance = account.balances.current ?? 0;
          const pct = total > 0 ? (balance / total) * 100 : 0;
          const apy = (account as { apy?: number }).apy;

          return (
            <div key={account.account_id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`${colors.bg} p-2.5 rounded-xl`}>
                    <Icon size={18} className={colors.text} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{account.name}</p>
                    <p className="text-xs text-slate-500">
                      {account.official_name ?? account.subtype}
                      {account.mask ? ` ···${account.mask}` : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">{fmt(balance)}</p>
                  {apy !== undefined && (
                    <p className="text-xs text-slate-400">{apy}% APY</p>
                  )}
                  {account.balances.available !== null && account.balances.available !== balance && (
                    <p className="text-xs text-slate-500">Avail: {fmt(account.balances.available ?? 0)}</p>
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
                {account.balances.iso_currency_code && (
                  <span className="text-xs text-slate-600">{account.balances.iso_currency_code}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
