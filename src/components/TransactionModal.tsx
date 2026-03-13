import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, MessageSquare, Repeat, Calendar, CalendarOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFinanceStore, type Transaction, type RecurringFrequency, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
  defaultType?: 'expense' | 'income';
  defaultAccountId?: string;
}

const frequencyLabels: Record<RecurringFrequency, string> = {
  daily: 'Diária',
  weekly: 'Semanal',
  monthly: 'Mensal',
  yearly: 'Anual',
};

export function TransactionModal({
  isOpen,
  onClose,
  transaction,
  defaultType = 'expense',
  defaultAccountId,
}: TransactionModalProps) {
  const { accounts, categories, addTransaction, updateTransaction } = useFinanceStore();

  const [type, setType] = useState<'expense' | 'income'>(defaultType);
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedAccount, setSelectedAccount] = useState(defaultAccountId || accounts[0]?.id || '');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFrequency, setRecurringFrequency] = useState<RecurringFrequency>('monthly');
  const [recurringEndDate, setRecurringEndDate] = useState('');

  const filteredCategories = categories.filter((c) => c.type === type);
  const quickAmounts = [10, 20, 50, 100, 200];

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setSelectedCategory(transaction.categoryId);
      setSelectedAccount(transaction.accountId);
      setDescription(transaction.description);
      setDate(transaction.date);
      setIsRecurring(transaction.isRecurring || false);
      setRecurringFrequency(transaction.recurringFrequency || 'monthly');
      setRecurringEndDate(transaction.recurringEndDate || '');
    } else {
      setType(defaultType);
      setAmount('');
      setSelectedCategory('');
      setSelectedAccount(defaultAccountId || accounts[0]?.id || '');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setIsRecurring(false);
      setRecurringFrequency('monthly');
      setRecurringEndDate('');
    }
  }, [transaction, isOpen, defaultType, defaultAccountId, accounts]);

  const handleSubmit = () => {
    if (!amount || !selectedCategory || !selectedAccount) {
      toast({
        title: 'Preencha todos os campos',
        description: 'Valor, categoria e conta são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const transactionData = {
      accountId: selectedAccount,
      categoryId: selectedCategory,
      type,
      amount: parseFloat(amount),
      date,
      description,
      isRecurring,
      recurringFrequency: isRecurring ? recurringFrequency : undefined,
      recurringEndDate: isRecurring && recurringEndDate ? recurringEndDate : undefined,
    };

    if (transaction) {
      updateTransaction(transaction.id, transactionData);
      toast({ title: 'Transação atualizada!' });
    } else {
      addTransaction(transactionData);
      toast({
        title: isRecurring ? 'Transação recorrente criada!' : 'Transação adicionada!',
        description: isRecurring 
          ? `${type === 'expense' ? 'Despesa' : 'Receita'} ${frequencyLabels[recurringFrequency].toLowerCase()} de ${formatCurrency(parseFloat(amount))} registrada.`
          : `${type === 'expense' ? 'Despesa' : 'Receita'} de ${formatCurrency(parseFloat(amount))} registrada.`,
      });
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border rounded-t-3xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-heading font-semibold">
                  {transaction ? 'Editar Transação' : 'Nova Transação'}
                </h2>
                <button onClick={onClose} className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-muted rounded-xl mb-6">
                <button
                  onClick={() => setType('expense')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
                    type === 'expense'
                      ? "bg-destructive text-destructive-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Minus className="h-4 w-4" />
                  Despesa
                </button>
                <button
                  onClick={() => setType('income')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
                    type === 'income'
                      ? "bg-success text-success-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Plus className="h-4 w-4" />
                  Receita
                </button>
              </div>

              {/* Amount Input */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Valor</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">R$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full h-14 pl-12 pr-4 text-2xl font-heading font-bold bg-muted border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {quickAmounts.map((qa) => (
                    <button
                      key={qa}
                      onClick={() => setAmount(qa.toString())}
                      className="px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-sm font-medium whitespace-nowrap transition-colors"
                    >
                      R$ {qa}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Data</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Category Selection */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Categoria</label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredCategories.slice(0, 8).map((category) => {
                    const Icon = getIconComponent(category.icon);
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all",
                          selectedCategory === category.id
                            ? "bg-primary/20 ring-2 ring-primary"
                            : "bg-muted hover:bg-muted/80"
                        )}
                      >
                        <div
                          className="h-8 w-8 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${category.color}20` }}
                        >
                          <Icon className="h-4 w-4" style={{ color: category.color }} />
                        </div>
                        <span className="text-[10px] text-muted-foreground truncate w-full text-center">
                          {category.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Account Selection */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Conta</label>
                <div className="flex gap-2 overflow-x-auto p-1">
                  {accounts.map((account) => {
                    const Icon = getIconComponent(account.icon);
                    return (
                      <button
                        key={account.id}
                        onClick={() => setSelectedAccount(account.id)}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all",
                          selectedAccount === account.id
                            ? "bg-primary/20 ring-2 ring-primary"
                            : "bg-muted hover:bg-muted/80"
                        )}
                      >
                        <div
                          className="h-6 w-6 rounded-md flex items-center justify-center"
                          style={{ backgroundColor: `${account.color}20` }}
                        >
                          <Icon className="h-3 w-3" style={{ color: account.color }} />
                        </div>
                        <span className="text-sm">{account.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Descrição</label>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ex: Almoço no restaurante"
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Recurring Toggle */}
              <div className="mb-6 p-4 bg-muted rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Repeat className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Transação Recorrente</p>
                      <p className="text-xs text-muted-foreground">Repetir automaticamente</p>
                    </div>
                  </div>
                  <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
                </div>

                <AnimatePresence>
                  {isRecurring && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 border-t border-border/50 space-y-3">
                        <div>
                          <label className="text-xs text-muted-foreground mb-2 block">Frequência</label>
                          <div className="grid grid-cols-4 gap-2">
                            {(Object.entries(frequencyLabels) as [RecurringFrequency, string][]).map(([key, label]) => (
                              <button
                                key={key}
                                onClick={() => setRecurringFrequency(key)}
                                className={cn(
                                  "py-2 px-3 rounded-lg text-xs font-medium transition-all",
                                  recurringFrequency === key
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-background hover:bg-background/80"
                                )}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <label className="text-xs text-muted-foreground mb-2 block">Data de término (opcional)</label>
                          <div className="relative">
                            <CalendarOff className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                              type="date"
                              value={recurringEndDate}
                              onChange={(e) => setRecurringEndDate(e.target.value)}
                              className="w-full h-10 pl-11 pr-4 bg-background border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                className={cn(
                  "w-full h-14 text-base font-semibold rounded-xl",
                  type === 'expense'
                    ? "bg-destructive hover:bg-destructive/90"
                    : "bg-success hover:bg-success/90"
                )}
              >
                {transaction ? 'Salvar Alterações' : `Confirmar ${type === 'expense' ? 'Despesa' : 'Receita'}`}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
