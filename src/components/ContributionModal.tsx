import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, MessageSquare, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFinanceStore, type Goal, formatCurrency } from '@/lib/store';
import { toast } from '@/hooks/use-toast';

interface ContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: Goal | null;
}

export function ContributionModal({ isOpen, onClose, goal }: ContributionModalProps) {
  const { addContribution } = useFinanceStore();
  
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const quickAmounts = [50, 100, 200, 500, 1000];

  const handleSubmit = () => {
    if (!amount || !goal) {
      toast({
        title: 'Preencha o valor',
        description: 'O valor da contribuição é obrigatório.',
        variant: 'destructive',
      });
      return;
    }

    addContribution(goal.id, {
      amount: parseFloat(amount),
      date,
      note: note || undefined,
    });

    toast({
      title: 'Contribuição adicionada!',
      description: `${formatCurrency(parseFloat(amount))} adicionados à meta "${goal.name}".`,
    });

    setAmount('');
    setNote('');
    setDate(new Date().toISOString().split('T')[0]);
    onClose();
  };

  if (!goal) return null;

  const remaining = goal.targetAmount - goal.currentAmount;
  const progress = (goal.currentAmount / goal.targetAmount) * 100;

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
                <div>
                  <h2 className="text-lg font-heading font-semibold">Nova Contribuição</h2>
                  <p className="text-sm text-muted-foreground">{goal.name}</p>
                </div>
                <button onClick={onClose} className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Progress Summary */}
              <div className="mb-6 p-4 bg-muted rounded-xl">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progresso atual</span>
                  <span className="font-medium">{progress.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-background rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-gradient-to-r from-success to-success/70 rounded-full transition-all"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{formatCurrency(goal.currentAmount)}</span>
                  <span className="text-success font-medium">Faltam {formatCurrency(remaining)}</span>
                </div>
              </div>

              {/* Amount */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Valor da Contribuição</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">R$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full h-14 pl-12 pr-4 text-2xl font-heading font-bold bg-muted border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-success"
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
                  {remaining > 0 && (
                    <button
                      onClick={() => setAmount(remaining.toFixed(2))}
                      className="px-4 py-2 rounded-lg bg-success/20 text-success hover:bg-success/30 text-sm font-medium whitespace-nowrap transition-colors"
                    >
                      Completar ({formatCurrency(remaining)})
                    </button>
                  )}
                </div>
              </div>

              {/* Date */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Data</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-success"
                  />
                </div>
              </div>

              {/* Note */}
              <div className="mb-6">
                <label className="text-xs text-muted-foreground mb-2 block">Nota (opcional)</label>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ex: Bônus do trabalho"
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-success"
                  />
                </div>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                className="w-full h-14 text-base font-semibold rounded-xl bg-success hover:bg-success/90"
              >
                <Plus className="h-5 w-5 mr-2" />
                Adicionar Contribuição
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
