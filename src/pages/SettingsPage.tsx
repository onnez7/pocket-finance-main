import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Tags, 
  Download, 
  Upload,
  Lock, 
  Moon, 
  Sun, 
  Mail, 
  Info, 
  LogOut, 
  ChevronRight,
  Crown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '@/components/BottomNav';
import { useFinanceStore } from '@/lib/store';
import { useThemeStore } from '@/hooks/use-theme';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function SettingsPage() {
  const navigate = useNavigate();
  const { accounts, transactions, categories, goals, importData } = useFinanceStore();
  const { theme, toggleTheme } = useThemeStore();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showBackupDialog, setShowBackupDialog] = useState(false);

  const handleExport = () => {
    const data = {
      accounts,
      transactions,
      categories,
      goals,
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pocket-finance-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({ title: 'Backup exportado com sucesso!' });
    setShowBackupDialog(false);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const data = JSON.parse(content);

          // Validate data structure
          if (
            Array.isArray(data.accounts) &&
            Array.isArray(data.transactions) &&
            Array.isArray(data.categories) &&
            Array.isArray(data.goals)
          ) {
            importData({
              accounts: data.accounts,
              transactions: data.transactions,
              categories: data.categories,
              goals: data.goals,
            });
            toast({ title: 'Backup importado com sucesso!' });
            setShowBackupDialog(false);
          } else {
            toast({
              title: 'Erro ao importar',
              description: 'O arquivo não possui um formato válido.',
              variant: 'destructive',
            });
          }
        } catch (error) {
          toast({
            title: 'Erro ao importar',
            description: 'Não foi possível ler o arquivo. Verifique se é um arquivo JSON válido.',
            variant: 'destructive',
          });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleLogout = () => {
    // Aqui você pode adicionar lógica de logout
    toast({ title: 'Sessão encerrada' });
    setShowLogoutDialog(false);
    navigate('/');
  };

  const handleThemeToggle = () => {
    toggleTheme();
    toast({ title: `Tema alterado para ${theme === 'light' ? 'escuro' : 'claro'}` });
  };

  const settingsOptions = [
    {
      icon: User,
      label: 'Perfil',
      description: 'Gerencie suas informações pessoais',
      onClick: () => navigate('/profile'),
    },
    {
      icon: Tags,
      label: 'Categorias',
      description: 'Organize suas receitas e despesas',
      onClick: () => navigate('/categories'),
    },
    {
      icon: Download,
      label: 'Backup/Export',
      description: 'Exporte ou importe seus dados',
      onClick: () => setShowBackupDialog(true),
    },
    {
      icon: Lock,
      label: 'PIN',
      description: 'Configure senha de segurança',
      onClick: () => navigate('/pin'),
    },
    {
      icon: theme === 'light' ? Moon : Sun,
      label: 'Tema',
      description: theme === 'light' ? 'Tema Claro' : 'Tema Escuro',
      onClick: handleThemeToggle,
    },
    {
      icon: Crown,
      label: 'Planos',
      description: 'Visualize e gerencie seu plano',
      onClick: () => navigate('/plans'),
    },
    {
      icon: Mail,
      label: 'Integração (Email)',
      description: 'Configure integração por email',
      onClick: () => toast({ title: 'Integração', description: 'Funcionalidade em desenvolvimento' }),
    },
    {
      icon: Info,
      label: 'Sobre',
      description: 'Informações sobre o aplicativo',
      onClick: () => toast({ 
        title: 'Sobre', 
        description: 'Pocket Finance v1.0.0 - Gerencie suas finanças pessoais de forma simples e eficiente.' 
      }),
    },
  ];

  const dangerOptions = [
    {
      icon: LogOut,
      label: 'Sair',
      description: 'Encerrar sessão atual',
      onClick: () => setShowLogoutDialog(true),
      variant: 'default' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <h1 className="text-xl font-heading font-bold">Configurações</h1>
      </header>

      {/* Settings Options */}
      <main className="px-5 space-y-6">
        <div className="space-y-2">
          {settingsOptions.map((option, index) => {
            const Icon = option.icon;
            return (
              <motion.button
                key={option.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={option.onClick}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium">{option.label}</p>
                    {option.description && (
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </motion.button>
            );
          })}
        </div>

        {/* Danger Zone */}
        <div className="space-y-2 pt-4">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase mb-2">Zona de Perigo</h2>
          {dangerOptions.map((option, index) => {
            const Icon = option.icon;
            return (
              <motion.button
                key={option.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (settingsOptions.length + index) * 0.05 }}
                onClick={option.onClick}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-colors group",
                  option.variant === 'destructive'
                    ? "bg-destructive/10 border-destructive/20 hover:bg-destructive/20"
                    : "bg-card border-border hover:border-primary/30"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center",
                    option.variant === 'destructive'
                      ? "bg-destructive/20"
                      : "bg-primary/10"
                  )}>
                    <Icon className={cn(
                      "h-5 w-5",
                      option.variant === 'destructive' ? "text-destructive" : "text-primary"
                    )} />
                  </div>
                  <div className="text-left">
                    <p className={cn(
                      "text-sm font-medium",
                      option.variant === 'destructive' ? "text-destructive" : ""
                    )}>
                      {option.label}
                    </p>
                    {option.description && (
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    )}
                  </div>
                </div>
                <ChevronRight className={cn(
                  "h-4 w-4 transition-colors",
                  option.variant === 'destructive' 
                    ? "text-destructive/50 group-hover:text-destructive" 
                    : "text-muted-foreground group-hover:text-primary"
                )} />
              </motion.button>
            );
          })}
        </div>
      </main>

      {/* Logout Confirmation */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Sair</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja sair? Você precisará fazer login novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>
              Sair
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Backup Dialog */}
      <Dialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
        <DialogContent className="bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Backup de Dados</DialogTitle>
            <DialogDescription>
              Exporte seus dados para um arquivo ou importe um backup anterior.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <button
              onClick={handleExport}
              className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors group"
            >
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Download className="h-6 w-6 text-primary" />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-medium">Exportar Backup</p>
                <p className="text-xs text-muted-foreground">Baixar seus dados em um arquivo JSON</p>
              </div>
            </button>
            <button
              onClick={handleImport}
              className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors group"
            >
              <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Upload className="h-6 w-6 text-success" />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-medium">Importar Backup</p>
                <p className="text-xs text-muted-foreground">Restaurar dados de um arquivo JSON</p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bottom Navigation */}
      <BottomNav activeTab="settings" />
    </div>
  );
}
