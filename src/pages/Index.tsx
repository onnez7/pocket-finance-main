import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { BalanceCard } from '@/components/BalanceCard';
import { AccountCard } from '@/components/AccountCard';
import { TransactionItem } from '@/components/TransactionItem';
import { MonthlyChart } from '@/components/MonthlyChart';
import { QuickAddButton } from '@/components/QuickAddButton';
import { TransactionModal } from '@/components/TransactionModal';
import { GoalCard } from '@/components/GoalCard';
import { BottomNav } from '@/components/BottomNav';
import { useFinanceStore, getGreeting } from '@/lib/store';

const Index = () => {
  const navigate = useNavigate();
  const { accounts, transactions, goals } = useFinanceStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'expense' | 'income'>('expense');
  const [modalAccountId, setModalAccountId] = useState<string | undefined>();

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  
  const { monthlyIncome, monthlyExpense } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    let income = 0;
    let expense = 0;
    
    transactions.forEach((t) => {
      const date = new Date(t.date);
      if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
      }
    });
    
    return { monthlyIncome: income, monthlyExpense: expense };
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);

  const handleQuickAdd = (accountId: string, type: 'income' | 'expense') => {
    setModalType(type);
    setModalAccountId(accountId);
    setIsModalOpen(true);
  };

  const openModal = () => {
    setModalType('expense');
    setModalAccountId(undefined);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-sm text-muted-foreground">{getGreeting()},</p>
          <h1 className="text-2xl font-heading font-bold">Roni</h1>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="px-5 space-y-6">
        {/* Balance Card */}
        <BalanceCard
          totalBalance={totalBalance}
          monthlyIncome={monthlyIncome}
          monthlyExpense={monthlyExpense}
        />

        {/* Account Cards */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-heading font-semibold">Suas Contas</h2>
            <button 
              onClick={() => navigate('/accounts')}
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              Ver todas
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
            {accounts.map((account, index) => (
              <AccountCard
                key={account.id}
                account={account}
                index={index}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        </section>

        {/* Monthly Chart */}
        <MonthlyChart />

        {/* Goals */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-heading font-semibold">Metas</h2>
            <button 
              onClick={() => navigate('/goals')}
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              Ver todas
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {goals.slice(0, 3).map((goal, index) => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                index={index}
                onClick={() => navigate('/goals')}
              />
            ))}
          </div>
        </section>

        {/* Recent Transactions */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-heading font-semibold">Transações Recentes</h2>
            <button 
              onClick={() => navigate('/transactions')}
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              Ver todas
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="rounded-xl bg-card border border-border">
            {recentTransactions.map((transaction, index) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                index={index}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Quick Add Button */}
      <QuickAddButton onClick={openModal} />

      {/* New Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultType={modalType}
        defaultAccountId={modalAccountId}
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Index;
