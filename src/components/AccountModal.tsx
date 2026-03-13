import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconPicker } from '@/components/IconPicker';
import { ColorPicker } from '@/components/ColorPicker';
import { accountIcons } from '@/lib/icons';
import { useFinanceStore, type Account } from '@/lib/store';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  account?: Account | null;
}

const accountTypes = [
  { value: 'checking', label: 'Conta Corrente' },
  { value: 'credit', label: 'Cartão de Crédito' },
  { value: 'savings', label: 'Poupança' },
] as const;

export function AccountModal({ isOpen, onClose, account }: AccountModalProps) {
  const { addAccount, updateAccount } = useFinanceStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<Account['type']>('checking');
  const [balance, setBalance] = useState('');
  const [icon, setIcon] = useState('building-2');
  const [color, setColor] = useState('#0466FF');

  useEffect(() => {
    if (account) {
      setName(account.name);
      setType(account.type);
      setBalance(account.balance.toString());
      setIcon(account.icon);
      setColor(account.color);
    } else {
      setName('');
      setType('checking');
      setBalance('');
      setIcon('building-2');
      setColor('#0466FF');
    }
  }, [account, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      toast({ title: 'Nome é obrigatório', variant: 'destructive' });
      return;
    }

    const accountData = {
      name: name.trim(),
      type,
      balance: parseFloat(balance) || 0,
      currency: 'BRL',
      icon,
      color,
    };

    if (account) {
      updateAccount(account.id, accountData);
      toast({ title: 'Conta atualizada!' });
    } else {
      addAccount(accountData);
      toast({ title: 'Conta criada!' });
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
                  {account ? 'Editar Conta' : 'Nova Conta'}
                </h2>
                <button onClick={onClose} className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Nome</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Conta Nubank"
                    className="w-full h-12 px-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Tipo</label>
                  <div className="flex gap-2">
                    {accountTypes.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => setType(t.value)}
                        className={cn(
                          "flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all",
                          type === t.value
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Saldo Inicial</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <input
                      type="number"
                      value={balance}
                      onChange={(e) => setBalance(e.target.value)}
                      placeholder="0,00"
                      className="w-full h-12 pl-12 pr-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Ícone</label>
                  <IconPicker
                    icons={accountIcons}
                    selectedIcon={icon}
                    selectedColor={color}
                    onSelectIcon={setIcon}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Cor</label>
                  <ColorPicker selectedColor={color} onSelectColor={setColor} />
                </div>

                <Button onClick={handleSubmit} className="w-full h-12 mt-4">
                  {account ? 'Salvar Alterações' : 'Criar Conta'}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
