export interface Account {
  id: string;
  name: string;
  institution: string;
  balance: number;
  type: 'checking' | 'savings' | 'money_market' | 'emergency';
  apy?: number;
  monthlyChange?: number;
}

export interface Child {
  id: string;
  name: string;
  age: number;
  avatar: string;
  accounts: {
    savings: number;
    plan529?: number;
    rothIra?: number;
    allowanceMonthly: number;
    allowanceSaved: number;
  };
  savingsGoal: number;
  transactions: Transaction[];
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  category: 'us_stocks' | 'intl_stocks' | 'bonds' | 'reits' | 'crypto' | 'cash';
  value: number;
  costBasis: number;
  shares?: number;
  pricePerShare?: number;
  dayChange?: number;
  dayChangePct?: number;
}

export interface PortfolioHistory {
  date: string;
  value: number;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  type: 'primary' | 'rental';
  purchasePrice: number;
  currentValue: number;
  mortgageBalance: number;
  mortgageRate: number;
  monthlyPayment: number;
  monthlyRent?: number;
  monthlyExpenses?: number;
  purchaseDate: string;
  image: string;
}

export type Section = 'overview' | 'cash' | 'kids' | 'investments' | 'realestate';
