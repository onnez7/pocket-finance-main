import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { useFinanceStore, formatCurrency } from '@/lib/store';

export function MonthlyChart() {
  const { transactions } = useFinanceStore();

  const monthlyData = useMemo(() => {
    const months: Record<string, { month: string; income: number; expense: number }> = {};
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const monthName = date.toLocaleDateString('pt-BR', { month: 'short' });
      months[key] = { month: monthName.charAt(0).toUpperCase() + monthName.slice(1), income: 0, expense: 0 };
    }

    transactions.forEach((t) => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (months[key]) {
        if (t.type === 'income') {
          months[key].income += t.amount;
        } else {
          months[key].expense += t.amount;
        }
      }
    });

    return Object.values(months);
  }, [transactions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-xl bg-card border border-border p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-heading font-semibold text-foreground">Fluxo Mensal</h3>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-success" />
            <span className="text-foreground/80">Receitas</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
            <span className="text-foreground/80">Despesas</span>
          </div>
        </div>
      </div>
      
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} barGap={4}>
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(var(--foreground) / 0.8)', fontSize: 11 }}
            />
            <YAxis 
              hide 
              domain={[0, 'dataMax + 1000']}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted) / 0.3)' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                color: 'hsl(var(--foreground))',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number, name: string) => [
                formatCurrency(value),
                name === 'income' ? 'Receitas' : 'Despesas'
              ]}
            />
            <Bar 
              dataKey="income" 
              radius={[4, 4, 0, 0]}
            >
              {monthlyData.map((_, index) => (
                <Cell key={`income-${index}`} fill="hsl(var(--success))" />
              ))}
            </Bar>
            <Bar 
              dataKey="expense" 
              radius={[4, 4, 0, 0]}
            >
              {monthlyData.map((_, index) => (
                <Cell key={`expense-${index}`} fill="hsl(var(--destructive))" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
