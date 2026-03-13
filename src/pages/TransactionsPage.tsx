import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronLeft, Trash2, Pencil, Calendar } from 'lucide-react';
import { useFinanceStore, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { TransactionModal } from '@/components/TransactionModal';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { BottomNav } from '@/components/BottomNav';

export function TransactionsPage() {
  const { transactions, accounts, categories, deleteTransaction } = useFinanceStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  
  const [editingTransaction, setEditingTransaction] = useState<typeof transactions[0] | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Search filter
      if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Account filter
      if (selectedAccount !== 'all' && t.accountId !== selectedAccount) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && t.categoryId !== selectedCategory) {
        return false;
      }
      // Period filter
      if (selectedPeriod !== 'all') {
        const transDate = new Date(t.date);
        const today = new Date();
        if (selectedPeriod === 'today' && transDate.toDateString() !== today.toDateString()) {
          return false;
        }
        if (selectedPeriod === 'week') {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (transDate < weekAgo) return false;
        }
        if (selectedPeriod === 'month') {
          if (transDate.getMonth() !== today.getMonth() || transDate.getFullYear() !== today.getFullYear()) {
            return false;
          }
        }
      }
      return true;
    });
  }, [transactions, searchQuery, selectedAccount, selectedCategory, selectedPeriod]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, typeof transactions> = {};
    filteredTransactions.forEach((t) => {
      const date = new Date(t.date).toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return groups;
  }, [filteredTransactions]);

  const handleDelete = () => {
    if (deletingId) {
      deleteTransaction(deletingId);
      toast({ title: 'Transação excluída!' });
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur px-5 pt-12 pb-4">
        <div className="flex items-center gap-4 mb-4">
          <h1 className="text-xl font-heading font-bold">Transações</h1>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar transações..."
            className="w-full h-12 pl-11 pr-12 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
              showFilters ? "bg-primary text-primary-foreground" : "bg-secondary"
            )}
          >
            <Filter className="h-4 w-4" />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 pb-2"
          >
            {/* Period Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { value: 'all', label: 'Todos' },
                { value: 'today', label: 'Hoje' },
                { value: 'week', label: 'Semana' },
                { value: 'month', label: 'Mês' },
              ].map((p) => (
                <button
                  key={p.value}
                  onClick={() => setSelectedPeriod(p.value)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                    selectedPeriod === p.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Account Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedAccount('all')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                  selectedAccount === 'all' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                Todas contas
              </button>
              {accounts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setSelectedAccount(a.id)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2",
                    selectedAccount === a.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: a.color }} />
                  {a.name}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                  selectedCategory === 'all' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                Todas categorias
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2",
                    selectedCategory === c.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </header>

      {/* Transactions List */}
      <main className="px-5">
        {Object.entries(groupedTransactions).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma transação encontrada</p>
          </div>
        ) : (
          Object.entries(groupedTransactions).map(([date, trans]) => (
            <div key={date} className="mb-6">
              <h3 className="text-xs text-muted-foreground capitalize mb-2 sticky top-32 bg-background py-1">
                {date}
              </h3>
              <div className="rounded-xl bg-card border border-border overflow-hidden">
                {trans.map((transaction, index) => {
                  const category = categories.find((c) => c.id === transaction.categoryId);
                  const account = accounts.find((a) => a.id === transaction.accountId);
                  const Icon = getIconComponent(category?.icon || '');
                  const isExpense = transaction.type === 'expense';

                  return (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-center gap-3 sm:gap-4 p-3 hover:bg-muted/50 transition-colors group"
                    >
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${category?.color}20` }}
                      >
                        <Icon className="h-5 w-5" style={{ color: category?.color }} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{transaction.description || category?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {category?.name} • {account?.name}
                        </p>
                        {/* Valor no mobile */}
                        <p className={cn("text-sm font-semibold mt-1 sm:hidden", isExpense ? "text-destructive" : "text-success")}>
                          {isExpense ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>

                      {/* Valor no desktop */}
                      <div className="hidden sm:block text-right">
                        <p className={cn("text-sm font-semibold", isExpense ? "text-destructive" : "text-success")}>
                          {isExpense ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>

                      {/* Actions - Coluna vertical na lateral */}
                      <div className="flex flex-col gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditingTransaction(transaction)}
                          className="h-8 w-8 rounded-lg bg-muted hover:bg-primary/20 flex items-center justify-center transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(transaction.id)}
                          className="h-8 w-8 rounded-lg bg-muted hover:bg-destructive/20 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </main>

      {/* Edit Modal */}
      <TransactionModal
        isOpen={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        transaction={editingTransaction}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir transação?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A transação será removida permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Bottom Navigation */}
      <BottomNav activeTab="transactions" />
    </div>
  );
}
