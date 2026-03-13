import { motion } from 'framer-motion';
import { Repeat } from 'lucide-react';
import { type Transaction, useFinanceStore, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { cn } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  index: number;
}

export function TransactionItem({ transaction, index }: TransactionItemProps) {
  const { accounts, categories } = useFinanceStore();
  
  const category = categories.find(c => c.id === transaction.categoryId);
  const account = accounts.find(a => a.id === transaction.accountId);
  
  const IconComponent = getIconComponent(category?.icon || '');

  const isExpense = transaction.type === 'expense';
  const formattedDate = new Date(transaction.date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group"
    >
      <div className="relative">
        <div
          className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${category?.color}20` }}
        >
          <IconComponent 
            className="h-5 w-5" 
            style={{ color: category?.color }} 
          />
        </div>
        {transaction.isRecurring && (
          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
            <Repeat className="h-3 w-3 text-primary-foreground" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium truncate">{transaction.description || category?.name}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {category?.name} • {account?.name}
          {transaction.isRecurring && ' • Recorrente'}
        </p>
      </div>
      
      <div className="text-right">
        <p className={cn(
          "text-sm font-semibold",
          isExpense ? "text-destructive" : "text-success"
        )}>
          {isExpense ? '-' : '+'}{formatCurrency(transaction.amount)}
        </p>
        <p className="text-xs text-muted-foreground">{formattedDate}</p>
      </div>
    </motion.div>
  );
}
