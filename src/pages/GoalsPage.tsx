import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Target, MoreVertical, Trash2, Edit, TrendingUp, Calendar } from 'lucide-react';
import { useFinanceStore, type Goal, formatCurrency } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { GoalModal } from '@/components/GoalModal';
import { ContributionModal } from '@/components/ContributionModal';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { BottomNav } from '@/components/BottomNav';

export function GoalsPage() {
  const navigate = useNavigate();

  const { goals, deleteGoal, deleteContribution } = useFinanceStore();
  
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null);
  const [contributionToDelete, setContributionToDelete] = useState<{ goalId: string; contributionId: string } | null>(null);

  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

  const handleEditGoal = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsGoalModalOpen(true);
  };

  const handleAddContribution = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsContributionModalOpen(true);
  };

  const handleDeleteGoal = (goal: Goal) => {
    setGoalToDelete(goal);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteGoal = () => {
    if (goalToDelete) {
      deleteGoal(goalToDelete.id);
      setDeleteDialogOpen(false);
      setGoalToDelete(null);
    }
  };

  const handleDeleteContribution = (goalId: string, contributionId: string) => {
    setContributionToDelete({ goalId, contributionId });
  };

  const confirmDeleteContribution = () => {
    if (contributionToDelete) {
      deleteContribution(contributionToDelete.goalId, contributionToDelete.contributionId);
      setContributionToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <div>
            <h1 className="text-xl font-heading font-bold">Metas Financeiras</h1>
            <p className="text-sm text-muted-foreground">{goals.length} metas ativas</p>
          </div>
        </div>

        {/* Overall Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-gradient-to-br from-success/20 to-success/5 border border-success/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-xl bg-success/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Progresso Total</p>
              <p className="text-2xl font-heading font-bold">{overallProgress.toFixed(1)}%</p>
            </div>
          </div>
          <div className="h-3 bg-background/50 rounded-full overflow-hidden mb-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(overallProgress, 100)}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-success to-success/70 rounded-full"
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{formatCurrency(totalCurrent)} acumulado</span>
            <span className="text-success font-medium">{formatCurrency(totalTarget)} total</span>
          </div>
        </motion.div>
      </header>

      {/* Goals List */}
      <main className="px-5 space-y-4">
        <AnimatePresence>
          {goals.map((goal, index) => {
            const Icon = getIconComponent(goal.icon);
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const remaining = goal.targetAmount - goal.currentAmount;
            const deadline = new Date(goal.deadline);
            const today = new Date();
            const daysRemaining = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            const isExpanded = expandedGoalId === goal.id;
            const isCompleted = progress >= 100;

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "rounded-2xl bg-card border border-border overflow-hidden",
                  isCompleted && "border-success/30"
                )}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${goal.color}20` }}
                    >
                      <Icon className="h-6 w-6" style={{ color: goal.color }} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{goal.name}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {daysRemaining > 0 
                                ? `${daysRemaining} dias restantes` 
                                : daysRemaining === 0 
                                  ? 'Vence hoje'
                                  : 'Prazo expirado'}
                            </span>
                          </div>
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="h-8 w-8 rounded-lg hover:bg-muted flex items-center justify-center">
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditGoal(goal)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteGoal(goal)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Progress */}
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-muted-foreground">{formatCurrency(goal.currentAmount)}</span>
                          <span className="font-medium">{formatCurrency(goal.targetAmount)}</span>
                        </div>
                        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(progress, 100)}%` }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                            className={cn(
                              "h-full rounded-full",
                              isCompleted 
                                ? "bg-success" 
                                : "bg-gradient-to-r from-primary to-primary/70"
                            )}
                            style={!isCompleted ? { backgroundColor: goal.color } : {}}
                          />
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-muted-foreground">
                            {isCompleted ? (
                              <span className="text-success font-medium">Meta atingida! 🎉</span>
                            ) : (
                              <>Faltam <span className="font-medium text-foreground">{formatCurrency(remaining)}</span></>
                            )}
                          </span>
                          <span className="text-xs font-medium" style={{ color: goal.color }}>
                            {progress.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mt-4">
                        <Button
                          size="sm"
                          onClick={() => handleAddContribution(goal)}
                          className="flex-1 h-9 bg-success hover:bg-success/90"
                          disabled={isCompleted}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Contribuir
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                          className="h-9"
                        >
                          {isExpanded ? 'Ocultar' : 'Histórico'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contributions History */}
                <AnimatePresence>
                  {isExpanded && goal.contributions.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-border overflow-hidden"
                    >
                      <div className="p-4 space-y-2">
                        <p className="text-xs font-medium text-muted-foreground mb-3">
                          Histórico de Contribuições
                        </p>
                        {goal.contributions
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((contribution) => (
                            <div
                              key={contribution.id}
                              className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
                            >
                              <div>
                                <p className="text-sm font-medium text-success">
                                  +{formatCurrency(contribution.amount)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(contribution.date).toLocaleDateString('pt-BR')}
                                  {contribution.note && ` • ${contribution.note}`}
                                </p>
                              </div>
                              <button
                                onClick={() => handleDeleteContribution(goal.id, contribution.id)}
                                className="h-8 w-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {isExpanded && goal.contributions.length === 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border p-4"
                  >
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Nenhuma contribuição ainda
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {goals.length === 0 && (
          <div className="text-center py-12">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium mb-1">Nenhuma meta ainda</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Crie sua primeira meta financeira
            </p>
            <Button onClick={() => setIsGoalModalOpen(true)} className="bg-success hover:bg-success/90">
              <Plus className="h-4 w-4 mr-2" />
              Nova Meta
            </Button>
          </div>
        )}
      </main>

      {/* FAB */}
      {goals.length > 0 && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setSelectedGoal(null);
            setIsGoalModalOpen(true);
          }}
          className="fixed bottom-24 right-5 h-14 w-14 rounded-2xl bg-success text-success-foreground shadow-lg flex items-center justify-center"
        >
          <Plus className="h-6 w-6" />
        </motion.button>
      )}

      {/* Modals */}
      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setSelectedGoal(null);
        }}
        goal={selectedGoal}
      />

      <ContributionModal
        isOpen={isContributionModalOpen}
        onClose={() => {
          setIsContributionModalOpen(false);
          setSelectedGoal(null);
        }}
        goal={selectedGoal}
      />

      {/* Delete Goal Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Meta</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a meta "{goalToDelete?.name}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteGoal} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Contribution Dialog */}
      <AlertDialog open={!!contributionToDelete} onOpenChange={() => setContributionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Contribuição</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta contribuição? 
              O valor será removido do progresso da meta.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteContribution} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Bottom Navigation */}   
      <BottomNav activeTab="goals" />
    </div>
  );
}
