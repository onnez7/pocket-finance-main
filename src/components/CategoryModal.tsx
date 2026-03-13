import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconPicker } from '@/components/IconPicker';
import { ColorPicker } from '@/components/ColorPicker';
import { categoryIcons } from '@/lib/icons';
import { useFinanceStore, type Category } from '@/lib/store';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: Category | null;
}

export function CategoryModal({ isOpen, onClose, category }: CategoryModalProps) {
  const { addCategory, updateCategory } = useFinanceStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [icon, setIcon] = useState('utensils');
  const [color, setColor] = useState('#FF6B6B');

  useEffect(() => {
    if (category) {
      setName(category.name);
      setType(category.type);
      setIcon(category.icon);
      setColor(category.color);
    } else {
      setName('');
      setType('expense');
      setIcon('utensils');
      setColor('#FF6B6B');
    }
  }, [category, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      toast({ title: 'Nome é obrigatório', variant: 'destructive' });
      return;
    }

    const categoryData = { name: name.trim(), type, icon, color };

    if (category) {
      updateCategory(category.id, categoryData);
      toast({ title: 'Categoria atualizada!' });
    } else {
      addCategory(categoryData);
      toast({ title: 'Categoria criada!' });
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
                  {category ? 'Editar Categoria' : 'Nova Categoria'}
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
                    placeholder="Ex: Alimentação"
                    className="w-full h-12 px-4 bg-muted border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Tipo</label>
                  <div className="flex gap-2 p-1 bg-muted rounded-xl">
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
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Ícone</label>
                  <div className="max-h-40 overflow-y-auto rounded-xl bg-muted/50 p-3">
                    <IconPicker
                      icons={categoryIcons}
                      selectedIcon={icon}
                      selectedColor={color}
                      onSelectIcon={setIcon}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Cor</label>
                  <ColorPicker selectedColor={color} onSelectColor={setColor} />
                </div>

                <Button onClick={handleSubmit} className="w-full h-12 mt-4">
                  {category ? 'Salvar Alterações' : 'Criar Categoria'}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
