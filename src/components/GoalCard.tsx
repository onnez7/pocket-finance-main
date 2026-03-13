import { motion } from 'framer-motion';
import { type Goal, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';

interface GoalCardProps {
  goal: Goal;
  index: number;
  onClick?: () => void;
}

export function GoalCard({ goal, index, onClick }: GoalCardProps) {
  const Icon = getIconComponent(goal.icon);
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const remaining = goal.targetAmount - goal.currentAmount;
  
  const deadline = new Date(goal.deadline);
  const today = new Date();
  const daysRemaining = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const isCompleted = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      onClick={onClick}
      className="rounded-xl bg-card border border-border p-4 hover:border-primary/30 transition-colors cursor-pointer"
    >
      <div className="flex items-start gap-3 mb-3">
        <div 
          className="h-10 w-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${goal.color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color: goal.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium truncate">{goal.name}</h4>
          <p className="text-xs text-muted-foreground">
            {isCompleted 
              ? 'Meta atingida! 🎉' 
              : daysRemaining > 0 
                ? `${daysRemaining} dias restantes` 
                : 'Prazo expirado'}
          </p>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{formatCurrency(goal.currentAmount)}</span>
          <span className="font-medium">{formatCurrency(goal.targetAmount)}</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 0.8, delay: 0.3 + index * 0.1 }}
            className="h-full rounded-full"
            style={{ backgroundColor: isCompleted ? '#22C55E' : goal.color }}
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-xs text-muted-foreground">
          {isCompleted ? (
            <span className="text-success">Completa</span>
          ) : (
            <>Faltam <span className="text-foreground font-medium">{formatCurrency(remaining)}</span></>
          )}
        </p>
        <span className="text-xs font-medium" style={{ color: goal.color }}>
          {progress.toFixed(0)}%
        </span>
      </div>
    </motion.div>
  );
}
