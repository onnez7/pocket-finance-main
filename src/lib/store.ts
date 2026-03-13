import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'credit' | 'savings';
  balance: number;
  currency: string;
  icon: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  icon: string;
  color: string;
  accountId?: string;
  contributions: GoalContribution[];
}

export interface GoalContribution {
  id: string;
  amount: number;
  date: string;
  note?: string;
}

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Transaction {
  id: string;
  accountId: string;
  categoryId: string;
  type: 'expense' | 'income';
  amount: number;
  date: string;
  description: string;
  isRecurring?: boolean;
  recurringFrequency?: RecurringFrequency;
  recurringEndDate?: string;
  parentRecurringId?: string;
}

interface FinanceStore {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  goals: Goal[];
  
  // Account actions
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, account: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  
  // Category actions
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  // Goal actions
  addGoal: (goal: Omit<Goal, 'id' | 'contributions'>) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addContribution: (goalId: string, contribution: Omit<GoalContribution, 'id'>) => void;
  deleteContribution: (goalId: string, contributionId: string) => void;
  
  // Reset store
  resetStore: () => void;
  // Import data
  importData: (data: { accounts: Account[]; transactions: Transaction[]; categories: Category[]; goals: Goal[] }) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const initialAccounts: Account[] = [
  { id: '1', name: 'Conta Corrente', type: 'checking', balance: 4523.45, currency: 'BRL', icon: 'building-2', color: '#0466FF' },
  { id: '2', name: 'Cartão Nubank', type: 'credit', balance: -1234.00, currency: 'BRL', icon: 'credit-card', color: '#8B5CF6' },
  { id: '3', name: 'Poupança', type: 'savings', balance: 8750.00, currency: 'BRL', icon: 'piggy-bank', color: '#22C55E' },
];

const initialCategories: Category[] = [
  { id: '1', name: 'Alimentação', type: 'expense', icon: 'utensils', color: '#FF6B6B' },
  { id: '2', name: 'Transporte', type: 'expense', icon: 'car', color: '#4ECDC4' },
  { id: '3', name: 'Moradia', type: 'expense', icon: 'home', color: '#45B7D1' },
  { id: '4', name: 'Lazer', type: 'expense', icon: 'gamepad-2', color: '#96CEB4' },
  { id: '5', name: 'Saúde', type: 'expense', icon: 'heart-pulse', color: '#FF8C94' },
  { id: '6', name: 'Educação', type: 'expense', icon: 'graduation-cap', color: '#A06CD5' },
  { id: '7', name: 'Salário', type: 'income', icon: 'briefcase', color: '#2ECC71' },
  { id: '8', name: 'Freelance', type: 'income', icon: 'laptop', color: '#3498DB' },
  { id: '9', name: 'Investimentos', type: 'income', icon: 'trending-up', color: '#F39C12' },
];

const initialTransactions: Transaction[] = [
  { id: '1', accountId: '1', categoryId: '1', type: 'expense', amount: 45.90, date: '2025-12-04', description: 'Almoço no restaurante' },
  { id: '2', accountId: '1', categoryId: '7', type: 'income', amount: 5500.00, date: '2025-12-03', description: 'Salário dezembro' },
  { id: '3', accountId: '2', categoryId: '4', type: 'expense', amount: 199.90, date: '2025-12-02', description: 'Netflix + Spotify' },
  { id: '4', accountId: '1', categoryId: '2', type: 'expense', amount: 150.00, date: '2025-12-02', description: 'Uber semana' },
  { id: '5', accountId: '3', categoryId: '9', type: 'income', amount: 234.50, date: '2025-12-01', description: 'Rendimento poupança' },
  { id: '6', accountId: '1', categoryId: '3', type: 'expense', amount: 1200.00, date: '2025-12-01', description: 'Aluguel' },
  { id: '7', accountId: '2', categoryId: '1', type: 'expense', amount: 89.90, date: '2025-11-30', description: 'iFood' },
  { id: '8', accountId: '1', categoryId: '8', type: 'income', amount: 2000.00, date: '2025-11-28', description: 'Projeto freelance' },
];

const initialGoals: Goal[] = [
  { 
    id: '1', 
    name: 'Reserva de Emergência', 
    targetAmount: 15000, 
    currentAmount: 8750, 
    deadline: '2026-06-30', 
    icon: 'shield', 
    color: '#22C55E',
    contributions: [
      { id: '1', amount: 5000, date: '2025-06-01', note: 'Depósito inicial' },
      { id: '2', amount: 2000, date: '2025-08-15', note: 'Bônus do trabalho' },
      { id: '3', amount: 1750, date: '2025-11-01', note: 'Economia mensal' },
    ]
  },
  { 
    id: '2', 
    name: 'Viagem Europa', 
    targetAmount: 25000, 
    currentAmount: 5200, 
    deadline: '2026-12-31', 
    icon: 'plane', 
    color: '#3498DB',
    contributions: [
      { id: '1', amount: 3000, date: '2025-03-01', note: 'Início da reserva' },
      { id: '2', amount: 2200, date: '2025-09-01', note: 'Economia trimestral' },
    ]
  },
  { 
    id: '3', 
    name: 'MacBook Pro', 
    targetAmount: 12000, 
    currentAmount: 3400, 
    deadline: '2025-06-01', 
    icon: 'laptop', 
    color: '#8B5CF6',
    contributions: [
      { id: '1', amount: 2000, date: '2025-01-15', note: 'Freelance extra' },
      { id: '2', amount: 1400, date: '2025-04-01', note: 'Venda de equipamento' },
    ]
  },
];

export const useFinanceStore = create<FinanceStore>()(
  persist(
    (set) => ({
      accounts: initialAccounts,
      categories: initialCategories,
      transactions: initialTransactions,
      goals: initialGoals,

      addAccount: (account) =>
        set((state) => ({
          accounts: [...state.accounts, { ...account, id: generateId() }],
        })),

      updateAccount: (id, account) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === id ? { ...a, ...account } : a
          ),
        })),

      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((a) => a.id !== id),
          transactions: state.transactions.filter((t) => t.accountId !== id),
        })),

      addCategory: (category) =>
        set((state) => ({
          categories: [...state.categories, { ...category, id: generateId() }],
        })),

      updateCategory: (id, category) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...category } : c
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [{ ...transaction, id: generateId() }, ...state.transactions],
        })),

      updateTransaction: (id, transaction) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...transaction } : t
          ),
        })),

      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),

      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, { ...goal, id: generateId(), contributions: [] }],
        })),

      updateGoal: (id, goal) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...goal } : g
          ),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      addContribution: (goalId, contribution) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  currentAmount: g.currentAmount + contribution.amount,
                  contributions: [...g.contributions, { ...contribution, id: generateId() }],
                }
              : g
          ),
        })),

      deleteContribution: (goalId, contributionId) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const contribution = g.contributions.find((c) => c.id === contributionId);
            return {
              ...g,
              currentAmount: g.currentAmount - (contribution?.amount || 0),
              contributions: g.contributions.filter((c) => c.id !== contributionId),
            };
          }),
        })),

      resetStore: () =>
        set(() => ({
          accounts: [],
          categories: [],
          transactions: [],
          goals: [],
        })),

      importData: (data) =>
        set(() => ({
          accounts: data.accounts || [],
          categories: data.categories || [],
          transactions: data.transactions || [],
          goals: data.goals || [],
        })),
    }),
    {
      name: 'finance-storage',
    }
  )
);

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
