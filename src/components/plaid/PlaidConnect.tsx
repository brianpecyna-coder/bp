import { useCallback, useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { Link2, Loader2, Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { useFinance, type ConnectedItem } from '../../context/FinanceContext';

function ConnectButton({ onSuccess }: { onSuccess: (item: ConnectedItem) => void }) {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [exchanging, setExchanging] = useState(false);

  useEffect(() => {
    fetch('/api/create-link-token', { method: 'POST' })
      .then((r) => r.json())
      .then((d) => {
        if (d.link_token) setLinkToken(d.link_token);
        else setFetchError(d.error ?? 'Failed to initialise Plaid');
      })
      .catch(() => setFetchError('Could not reach /api/create-link-token'));
  }, []);

  const onPlaidSuccess = useCallback(
    async (public_token: string, metadata: { institution: { name: string } | null }) => {
      setExchanging(true);
      try {
        const res = await fetch('/api/exchange-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_token, institution: metadata.institution }),
        });
        const data = await res.json();
        if (data.access_token) {
          onSuccess({
            access_token: data.access_token,
            item_id: data.item_id,
            institution_name: data.institution_name,
            connected_at: new Date().toISOString(),
          });
        }
      } finally {
        setExchanging(false);
      }
    },
    [onSuccess]
  );

  const { open, ready } = usePlaidLink({
    token: linkToken ?? '',
    onSuccess: onPlaidSuccess,
  });

  if (fetchError) {
    return (
      <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
        <AlertCircle size={13} />
        {fetchError}
      </div>
    );
  }

  return (
    <button
      onClick={() => open()}
      disabled={!ready || exchanging}
      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
    >
      {exchanging ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
      {exchanging ? 'Connecting…' : 'Connect Account'}
    </button>
  );
}

export default function PlaidConnect() {
  const { connectedItems, addItem, removeItem, refresh, loading, isDemo } = useFinance();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Connected Banks</h3>
          {isDemo && (
            <p className="text-xs text-amber-400 mt-0.5">Demo mode — showing sample data</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isDemo && (
            <button
              onClick={refresh}
              disabled={loading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-40"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          )}
          <ConnectButton onSuccess={addItem} />
        </div>
      </div>

      {connectedItems.length > 0 ? (
        <div className="space-y-2">
          {connectedItems.map((item) => (
            <div
              key={item.item_id}
              className="flex items-center justify-between bg-slate-800/60 rounded-lg px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-sm text-slate-200">{item.institution_name}</span>
                <span className="text-xs text-slate-500">
                  · connected {new Date(item.connected_at).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => removeItem(item.item_id)}
                className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors"
                title="Disconnect"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          Connect your bank accounts to see live balances, transactions, and investments.
        </p>
      )}
    </div>
  );
}
