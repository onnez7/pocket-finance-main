import { motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { type Account, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { cn } from '@/lib/utils';

interface AccountCardProps {
  account: Account;
  index: number;
  onQuickAdd?: (accountId: string, type: 'income' | 'expense') => void;
}

export function AccountCard({ account, index, onQuickAdd }: AccountCardProps) {
  const Icon = getIconComponent(account.icon);
  const isNegative = account.balance < 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="min-w-[200px] flex-shrink-0 rounded-xl bg-card border border-border p-4 hover:border-primary/50 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="h-10 w-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${account.color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color: account.color }} />
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onQuickAdd?.(account.id, 'income')}
            className="h-7 w-7 rounded-md bg-success/20 hover:bg-success/30 flex items-center justify-center transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-success" />
          </button>
          <button
            onClick={() => onQuickAdd?.(account.id, 'expense')}
            className="h-7 w-7 rounded-md bg-destructive/20 hover:bg-destructive/30 flex items-center justify-center transition-colors"
          >
            <Minus className="h-3.5 w-3.5 text-destructive" />
          </button>
        </div>
      </div>
      
      <p className="text-xs text-muted-foreground mb-1">{account.name}</p>
      <p className={cn(
        "text-lg font-heading font-semibold",
        isNegative ? "text-destructive" : "text-foreground"
      )}>
        {formatCurrency(account.balance)}
      </p>
    </motion.div>
  );
}
