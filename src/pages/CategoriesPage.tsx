import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Tags, Minus, ChevronLeft } from 'lucide-react';
import { useFinanceStore, type Category } from '@/lib/store';
import { getIconComponent } from '@/lib/icons';
import { CategoryModal } from '@/components/CategoryModal';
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

export function CategoriesPage() {
  const { categories, deleteCategory } = useFinanceStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');

  const filteredCategories = categories.filter((c) => {
    if (filter === 'all') return true;
    return c.type === filter;
  });

  const expenseCount = categories.filter((c) => c.type === 'expense').length;
  const incomeCount = categories.filter((c) => c.type === 'income').length;

  const handleDelete = () => {
    if (deletingId) {
      deleteCategory(deletingId);
      toast({ title: 'Categoria excluída!' });
      setDeletingId(null);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => window.history.back()} className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-heading font-bold">Categorias</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-destructive/10 p-4 border border-destructive/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Minus className="h-4 w-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Despesas</span>
            </div>
            <p className="text-2xl font-heading font-bold text-destructive">{expenseCount}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl bg-success/10 p-4 border border-success/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Plus className="h-4 w-4 text-success" />
              <span className="text-xs text-muted-foreground">Receitas</span>
            </div>
            <p className="text-2xl font-heading font-bold text-success">{incomeCount}</p>
          </motion.div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 p-1 bg-muted rounded-xl">
          {[
            { value: 'all', label: 'Todas' },
            { value: 'expense', label: 'Despesas' },
            { value: 'income', label: 'Receitas' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value as typeof filter)}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                filter === f.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {/* Categories List */}
      <main className="px-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-heading font-semibold">
            {filter === 'all' && 'Todas as Categorias'}
            {filter === 'expense' && 'Categorias de Despesa'}
            {filter === 'income' && 'Categorias de Receita'}
          </h2>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Nova
          </button>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Tags className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">Nenhuma categoria encontrada</p>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Criar categoria
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredCategories.map((category, index) => {
              const Icon = getIconComponent(category.icon);

              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-xl bg-card border border-border p-4 hover:border-primary/30 transition-colors group relative"
                >
                  {/* Actions */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(category)}
                      className="h-7 w-7 rounded-md bg-muted hover:bg-primary/20 flex items-center justify-center transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => setDeletingId(category.id)}
                      className="h-7 w-7 rounded-md bg-muted hover:bg-destructive/20 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  </div>

                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <Icon className="h-6 w-6" style={{ color: category.color }} />
                  </div>

                  <p className="font-medium text-sm truncate">{category.name}</p>
                  <p className={cn(
                    "text-xs mt-1",
                    category.type === 'expense' ? "text-destructive" : "text-success"
                  )}>
                    {category.type === 'expense' ? 'Despesa' : 'Receita'}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        category={editingCategory}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A categoria será removida permanentemente.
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
      <BottomNav activeTab="settings" />
    </div>
  );
}
