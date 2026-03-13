import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFinanceStore, type Goal, formatCurrency } from '@/lib/store';
import { IconPicker } from '@/components/IconPicker';
import { ColorPicker } from '@/components/ColorPicker';
import { goalIcons, presetColors } from '@/lib/icons';
import { toast } from '@/hooks/use-toast';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal?: Goal | null;
}

export function GoalModal({ isOpen, onClose, goal }: GoalModalProps) {
  const { accounts, addGoal, updateGoal } = useFinanceStore();
  
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState('target');
  const [color, setColor] = useState('#22C55E');
  const [accountId, setAccountId] = useState('');

  useEffect(() => {
    if (goal) {
      setName(goal.name);
      setTargetAmount(goal.targetAmount.toString());
      setCurrentAmount(goal.currentAmount.toString());
      setDeadline(goal.deadline);
      setIcon(goal.icon);
      setColor(goal.color);
      setAccountId(goal.accountId || '');
    } else {
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      setIcon('target');
      setColor('#22C55E');
      setAccountId('');
    }
  }, [goal, isOpen]);

  const handleSubmit = () => {
    if (!name || !targetAmount || !deadline) {
      toast({
        title: 'Preencha todos os campos',
        description: 'Nome, valor alvo e prazo são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const goalData = {
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      deadline,
      icon,
      color,
      accountId: accountId || undefined,
    };

    if (goal) {
      updateGoal(goal.id, goalData);
      toast({ title: 'Meta atualizada!' });
    } else {
      addGoal(goalData);
      toast({
        title: 'Meta criada!',
        description: `Meta "${name}" de ${formatCurrency(parseFloat(targetAmount))} criada com sucesso.`,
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
                  {goal ? 'Editar Meta' : 'Nova Meta'}
                </h2>
                <button onClick={onClose} className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Name */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Nome da Meta</label>
                <div className="relative">
                  <Target className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Reserva de emergência"
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Target Amount */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Valor Alvo</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full h-12 pl-12 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Current Amount (only for new goals) */}
              {!goal && (
                <div className="mb-5">
                  <label className="text-xs text-muted-foreground mb-2 block">Valor Inicial (opcional)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <input
                      type="number"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      placeholder="0,00"
                      className="w-full h-12 pl-12 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              )}

              {/* Deadline */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Prazo</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full h-12 pl-11 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Account (optional) */}
              <div className="mb-5">
                <label className="text-xs text-muted-foreground mb-2 block">Conta Vinculada (opcional)</label>
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="w-full h-12 px-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Nenhuma</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Icon & Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Ícone</label>
                  <IconPicker 
                    icons={goalIcons} 
                    selectedIcon={icon} 
                    selectedColor={color} 
                    onSelectIcon={setIcon} 
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Cor</label>
                  <ColorPicker selectedColor={color} onSelectColor={setColor} />
                </div>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                className="w-full h-14 text-base font-semibold rounded-xl bg-success hover:bg-success/90"
              >
                {goal ? 'Salvar Alterações' : 'Criar Meta'}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
