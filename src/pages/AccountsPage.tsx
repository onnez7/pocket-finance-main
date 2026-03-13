import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react';
import { useFinanceStore, formatCurrency, type Account } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { AccountModal } from '@/components/AccountModal';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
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

export function AccountsPage() {
  const { accounts, deleteAccount } = useFinanceStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const handleDelete = () => {
    if (deletingId) {
      deleteAccount(deletingId);
      toast({ title: 'Conta excluída!' });
      setDeletingId(null);
    }
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingAccount(null);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-xl font-heading font-bold">Contas</h1>
        </div>

        {/* Total Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-5 glass"
        >
          <p className="text-sm text-muted-foreground mb-1">Saldo Total</p>
          <p className={cn(
            "text-3xl font-heading font-bold",
            totalBalance < 0 && "text-destructive"
          )}>
            {formatCurrency(totalBalance)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {accounts.length} conta{accounts.length !== 1 && 's'}
          </p>
        </motion.div>
      </header>

      {/* Accounts List */}
      <main className="px-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-heading font-semibold">Suas Contas</h2>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Nova Conta
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">Nenhuma conta cadastrada</p>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Criar primeira conta
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((account, index) => {
              const Icon = getIconComponent(account.icon);
              const isNegative = account.balance < 0;

              return (
                <motion.div
                  key={account.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-xl bg-card border border-border p-4 hover:border-primary/30 transition-colors group"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${account.color}20` }}
                    >
                      <Icon className="h-6 w-6" style={{ color: account.color }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{account.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {account.type === 'checking' && 'Conta Corrente'}
                        {account.type === 'credit' && 'Cartão de Crédito'}
                        {account.type === 'savings' && 'Poupança'}
                      </p>
                      {/* Saldo no mobile */}
                      <p className={cn(
                        "text-lg font-heading font-semibold mt-2 sm:hidden",
                        isNegative ? "text-destructive" : "text-foreground"
                      )}>
                        {formatCurrency(account.balance)}
                      </p>
                    </div>

                    {/* Saldo no desktop */}
                    <div className="hidden sm:block text-right">
                      <p className={cn(
                        "text-lg font-heading font-semibold",
                        isNegative ? "text-destructive" : "text-foreground"
                      )}>
                        {formatCurrency(account.balance)}
                      </p>
                    </div>

                    {/* Actions - Coluna vertical na lateral */}
                    <div className="flex flex-col gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(account)}
                        className="h-9 w-9 rounded-lg bg-muted hover:bg-primary/20 flex items-center justify-center transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeletingId(account.id)}
                        className="h-9 w-9 rounded-lg bg-muted hover:bg-destructive/20 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal */}
      <AccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
        }}
        account={editingAccount}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir conta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as transações desta conta também serão excluídas.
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
      <BottomNav activeTab="accounts" />
    </div>
  );
}
