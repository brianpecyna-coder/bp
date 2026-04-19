import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface ConnectedItem {
  access_token: string;
  item_id: string;
  institution_name: string;
  connected_at: string;
}

interface PlaidAccount {
  account_id: string;
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null;
  balances: {
    available: number | null;
    current: number | null;
    limit: number | null;
    iso_currency_code: string | null;
  };
  mask: string | null;
}

interface PlaidTransaction {
  transaction_id: string;
  account_id: string;
  name: string;
  amount: number;
  date: string;
  category: string[] | null;
  pending: boolean;
}

interface PlaidHolding {
  account_id: string;
  security_id: string;
  quantity: number;
  institution_value: number;
  cost_basis: number | null;
}

interface PlaidSecurity {
  security_id: string;
  ticker_symbol: string | null;
  name: string | null;
  type: string | null;
  close_price: number | null;
}

interface FinanceState {
  connectedItems: ConnectedItem[];
  accounts: PlaidAccount[];
  transactions: PlaidTransaction[];
  holdings: PlaidHolding[];
  securities: PlaidSecurity[];
  loading: boolean;
  error: string | null;
  isDemo: boolean;
}

interface FinanceContextValue extends FinanceState {
  addItem: (item: ConnectedItem) => void;
  removeItem: (item_id: string) => void;
  refresh: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

const STORAGE_KEY = 'financehub_items';

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? res.statusText);
  }
  return res.json();
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [connectedItems, setConnectedItems] = useState<ConnectedItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  });

  const [accounts, setAccounts] = useState<PlaidAccount[]>([]);
  const [transactions, setTransactions] = useState<PlaidTransaction[]>([]);
  const [holdings, setHoldings] = useState<PlaidHolding[]>([]);
  const [securities, setSecurities] = useState<PlaidSecurity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDemo = connectedItems.length === 0;

  const fetchAll = useCallback(async (items: ConnectedItem[]) => {
    if (!items.length) return;
    setLoading(true);
    setError(null);
    const tokens = items.map((i) => i.access_token);
    try {
      const [acctData, txData, invData] = await Promise.allSettled([
        post<{ accounts: PlaidAccount[] }>('/api/accounts', { access_tokens: tokens }),
        post<{ transactions: PlaidTransaction[] }>('/api/transactions', { access_tokens: tokens, days: 60 }),
        post<{ holdings: PlaidHolding[]; securities: PlaidSecurity[] }>('/api/investments', { access_tokens: tokens }),
      ]);

      if (acctData.status === 'fulfilled') setAccounts(acctData.value.accounts);
      if (txData.status === 'fulfilled') setTransactions(txData.value.transactions);
      if (invData.status === 'fulfilled') {
        setHoldings(invData.value.holdings);
        setSecurities(invData.value.securities);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (connectedItems.length) fetchAll(connectedItems);
  }, [connectedItems, fetchAll]);

  const addItem = useCallback((item: ConnectedItem) => {
    setConnectedItems((prev) => {
      const next = [...prev.filter((i) => i.item_id !== item.item_id), item];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeItem = useCallback((item_id: string) => {
    setConnectedItems((prev) => {
      const next = prev.filter((i) => i.item_id !== item_id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const refresh = useCallback(() => {
    fetchAll(connectedItems);
  }, [connectedItems, fetchAll]);

  return (
    <FinanceContext.Provider
      value={{ connectedItems, accounts, transactions, holdings, securities, loading, error, isDemo, addItem, removeItem, refresh }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
