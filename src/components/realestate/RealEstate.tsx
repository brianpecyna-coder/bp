import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Percent, Calendar } from 'lucide-react';
import { properties } from '../../data/mockData';
import Header from '../layout/Header';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

function PropertyCard({ property }: { property: (typeof properties)[0] }) {
  const equity = property.currentValue - property.mortgageBalance;
  const ltv = (property.mortgageBalance / property.currentValue) * 100;
  const appreciation = property.currentValue - property.purchasePrice;
  const appreciationPct = (appreciation / property.purchasePrice) * 100;
  const isRental = property.type === 'rental';
  const monthlyNOI = isRental
    ? (property.monthlyRent ?? 0) - (property.monthlyExpenses ?? 0) - property.monthlyPayment
    : null;
  const capRate = isRental && property.monthlyRent
    ? (((property.monthlyRent - (property.monthlyExpenses ?? 0)) * 12) / property.currentValue) * 100
    : null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700/60 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{property.image}</span>
          <div>
            <p className="font-semibold text-white text-sm">{property.name}</p>
            <p className="text-xs text-slate-400">{property.address}</p>
          </div>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${
            isRental ? 'bg-emerald-400/15 text-emerald-400' : 'bg-indigo-400/15 text-indigo-400'
          }`}
        >
          {isRental ? 'Rental' : 'Primary'}
        </span>
      </div>

      <div className="p-5">
        {/* Value & Equity */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Current Value</p>
            <p className="text-base font-bold text-white">{fmt(property.currentValue)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Equity</p>
            <p className="text-base font-bold text-emerald-400">{fmt(equity)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Mortgage</p>
            <p className="text-base font-bold text-slate-300">{fmt(property.mortgageBalance)}</p>
          </div>
        </div>

        {/* LTV Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Loan-to-Value</span>
            <span className={ltv < 80 ? 'text-emerald-400' : 'text-amber-400'}>{ltv.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 relative">
            <div
              className={`h-2 rounded-full ${ltv < 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${ltv}%` }}
            />
            <div className="absolute top-0 left-[80%] w-px h-2 bg-slate-500" title="80% threshold" />
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { icon: Percent, label: 'Rate', value: `${property.mortgageRate}%` },
            { icon: DollarSign, label: 'Mo. Payment', value: fmt(property.monthlyPayment) },
            { icon: TrendingUp, label: 'Appreciation', value: `${fmt(appreciation)} (${appreciationPct.toFixed(1)}%)`, color: 'text-emerald-400' },
            { icon: Calendar, label: 'Purchased', value: new Date(property.purchaseDate).getFullYear().toString() },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-2 bg-slate-800/50 rounded-lg px-3 py-2">
              <Icon size={12} className="text-slate-500 flex-shrink-0" />
              <div>
                <p className="text-slate-500">{label}</p>
                <p className={`font-medium mt-0.5 ${color ?? 'text-slate-300'}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Rental Income (if applicable) */}
        {isRental && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Rental Income</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Gross Rent', value: fmt(property.monthlyRent!), color: 'text-emerald-400' },
                { label: 'Expenses', value: fmt(property.monthlyExpenses!), color: 'text-red-400' },
                { label: 'Net NOI', value: monthlyNOI !== null ? fmt(monthlyNOI) : '—', color: monthlyNOI! > 0 ? 'text-emerald-400' : 'text-red-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center bg-slate-800/50 rounded-lg py-2">
                  <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                  <p className={`text-sm font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>
            {capRate !== null && (
              <p className="text-xs text-slate-400 mt-2">
                Cap Rate: <span className="text-indigo-400 font-medium">{capRate.toFixed(2)}%</span>
                &nbsp;·&nbsp;
                Annual NOI: <span className="text-emerald-400 font-medium">{fmt(monthlyNOI! * 12)}</span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RealEstate() {
  const totalValue = properties.reduce((s, p) => s + p.currentValue, 0);
  const totalMortgage = properties.reduce((s, p) => s + p.mortgageBalance, 0);
  const totalEquity = totalValue - totalMortgage;
  const monthlyRentalNOI = properties
    .filter((p) => p.type === 'rental')
    .reduce((s, p) => s + (p.monthlyRent ?? 0) - (p.monthlyExpenses ?? 0) - p.monthlyPayment, 0);

  const equityData = properties.map((p) => ({
    name: p.name.replace('Rental Property – ', '').replace('Primary Residence', 'Primary'),
    equity: p.currentValue - p.mortgageBalance,
    mortgage: p.mortgageBalance,
  }));

  return (
    <div>
      <Header title="Real Estate" subtitle="Properties, equity, and rental performance" />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Portfolio Value', value: fmt(totalValue), color: 'text-white' },
          { label: 'Total Equity', value: fmt(totalEquity), color: 'text-emerald-400' },
          { label: 'Total Mortgage', value: fmt(totalMortgage), color: 'text-slate-300' },
          { label: 'Monthly Rental NOI', value: fmt(monthlyRentalNOI), color: 'text-indigo-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">{label}</p>
            <p className={`text-lg font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Equity Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
        <p className="text-sm font-semibold text-white mb-4">Equity vs. Mortgage by Property</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={equityData} barSize={40}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                formatter={(v, name) => [fmt(Number(v)), String(name) === 'equity' ? 'Equity' : 'Mortgage']}
              />
              <Bar dataKey="mortgage" stackId="a" fill="#334155" radius={[0, 0, 4, 4]} name="mortgage" />
              <Bar dataKey="equity" stackId="a" fill="#34d399" radius={[4, 4, 0, 0]} name="equity" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Property Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {properties.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </div>
  );
}
