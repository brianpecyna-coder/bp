import { useState } from 'react';
import type { Section } from './types';
import { FinanceProvider } from './context/FinanceContext';
import Sidebar from './components/layout/Sidebar';
import Overview from './components/overview/Overview';
import CashSavings from './components/cash/CashSavings';
import KidsFinances from './components/kids/KidsFinances';
import Investments from './components/investments/Investments';
import RealEstate from './components/realestate/RealEstate';

export default function App() {
  const [section, setSection] = useState<Section>('overview');

  const content = {
    overview: <Overview />,
    cash: <CashSavings />,
    kids: <KidsFinances />,
    investments: <Investments />,
    realestate: <RealEstate />,
  }[section];

  return (
    <FinanceProvider>
      <div className="flex min-h-screen bg-slate-950">
        <Sidebar active={section} onNavigate={setSection} />
        <main className="flex-1 ml-56 p-6 min-w-0">
          {content}
        </main>
      </div>
    </FinanceProvider>
  );
}
