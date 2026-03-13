import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Gift } from 'lucide-react'; // Import Gift icon
import { Input } from '@/components/ui/input'; // Import the Input component

type PlanType = 'free' | 'monthly' | 'annual' | 'lifetime'; // Add 'lifetime' to PlanType

interface Plan {
  name: string;
  type: PlanType;
  price: string;
  features: string[];
  isCurrent: boolean;
}

export const PlansPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [currentPlanType, setCurrentPlanType] = useState<PlanType | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [lifetimeCode, setLifetimeCode] = useState<string>(''); // State for lifetime code input

  useEffect(() => {
    const fetchUserAndPlan = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        setUserId(user.id);
        const { data: subscription, error } = await supabase
          .from('subscriptions')
          .select('plan_type')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found (no existing subscription)
          console.error('Error fetching subscription:', error.message);
          toast({
            title: 'Erro',
            description: 'Falha ao carregar seu plano atual.',
            variant: 'destructive',
          });
          setCurrentPlanType('free'); // Assume free if error
        } else if (subscription) {
          setCurrentPlanType(subscription.plan_type as PlanType);
        } else {
          setCurrentPlanType('free'); // Default to free if no subscription found
        }
      } else {
        navigate('/login'); // Redirect to login if no user
      }
      setLoading(false);
    };

    fetchUserAndPlan();
  }, [toast, navigate]);

  const handlePlanChange = async (newPlanType: Exclude<PlanType, 'lifetime'>) => { // Exclude lifetime as it's handled separately
    if (!userId || loading) return;

    setLoading(true);
    const { error } = await supabase
      .from('subscriptions')
      .upsert(
        {
          user_id: userId,
          plan_type: newPlanType,
          status: 'active',
          start_date: new Date().toISOString().split('T')[0],
          end_date: newPlanType === 'monthly'
            ? new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0]
            : newPlanType === 'annual'
            ? new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
            : null, // Free plan doesn't need an end_date
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' } // Update if user_id already exists
      );

    if (error) {
      console.error('Error updating plan:', error.message);
      toast({
        title: 'Erro',
        description: `Falha ao atualizar seu plano para ${newPlanType}.`,
        variant: 'destructive',
      });
    } else {
      setCurrentPlanType(newPlanType);
      toast({
        title: 'Sucesso',
        description: `Seu plano foi atualizado para ${newPlanType}.`,
      });
    }
    setLoading(false);
  };

  const handleLifetimeCodeSubmit = async () => {
    if (!userId || loading) return;

    setLoading(true);
    // Dummy code for demonstration. In a real app, this would involve a server-side check.
    const validLifetimeCode = 'GEMINI_LIFETIME_2025';

    if (lifetimeCode === validLifetimeCode) {
      const { error } = await supabase
        .from('subscriptions')
        .upsert(
          {
            user_id: userId,
            plan_type: 'lifetime',
            status: 'active',
            start_date: new Date().toISOString().split('T')[0],
            end_date: null, // Lifetime plan has no end date
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );

      if (error) {
        console.error('Error updating to lifetime plan:', error.message);
        toast({
          title: 'Erro',
          description: 'Falha ao ativar o plano vitalício.',
          variant: 'destructive',
        });
      } else {
        setCurrentPlanType('lifetime');
        toast({
          title: 'Sucesso!',
          description: 'Parabéns! Seu plano vitalício foi ativado.',
        });
      }
    } else {
      toast({
        title: 'Código Inválido',
        description: 'O código inserido não é válido. Verifique e tente novamente.',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  const plans: Plan[] = [
    {
      name: 'Gratuito',
      type: 'free',
      price: 'R$0/mês',
      features: ['Até 5 contas', 'Rastreamento básico de transações', 'Relatórios mensais'],
      isCurrent: currentPlanType === 'free',
    },
    {
      name: 'Mensal',
      type: 'monthly',
      price: 'R$9,99/mês',
      features: ['Contas ilimitadas', 'Análises avançadas', 'Ferramentas de orçamento', 'Suporte prioritário'],
      isCurrent: currentPlanType === 'monthly',
    },
    {
      name: 'Anual',
      type: 'annual',
      price: 'R$99,99/ano',
      features: ['Todos os recursos do plano Mensal', 'Acesso antecipado exclusivo a novos recursos', 'Gerente de contas dedicado'],
      isCurrent: currentPlanType === 'annual',
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Planos de Assinatura</h1>
            {currentPlanType === 'lifetime' ? (
              <p className="text-lg text-primary mt-1 flex items-center gap-2">
                <Gift className="h-5 w-5" /> Você possui o Plano Vitalício!
              </p>
            ) : (
              <p className="text-lg text-muted-foreground mt-1">Seu plano atual: <span className="font-semibold capitalize">{currentPlanType}</span></p>
            )}
          </div>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Carregando planos...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {plans.map((plan) => (
                <Card key={plan.type} className={`flex flex-col h-full ${plan.isCurrent ? 'border-primary shadow-lg scale-105' : 'hover:shadow-md transition-shadow'}`}>
                  <CardHeader className="text-center pb-4">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <CardDescription className="text-3xl font-semibold mt-2">{plan.price}</CardDescription>
                    {plan.isCurrent && <Badge className="mx-auto mt-2 w-fit bg-primary hover:bg-primary">Plano Atual</Badge>}
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col justify-between pt-0">
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                            className="h-4 w-4 text-green-500 mr-2 flex-shrink-0"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-12.75" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6">
                      <Button
                        className="w-full"
                        onClick={() => handlePlanChange(plan.type)}
                        disabled={plan.isCurrent || loading || currentPlanType === 'lifetime'}
                      >
                        {currentPlanType === 'lifetime' ? 'Você já possui o plano Vitalício' : (plan.isCurrent ? 'Seu Plano Atual' : `Escolher Plano ${plan.name}`)}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {currentPlanType !== 'lifetime' && (
              <Card className="p-6 border-dashed border-2 border-muted-foreground/50 bg-secondary/20">
                <CardHeader className="text-center pb-4">
                  <Gift className="h-8 w-8 mx-auto text-primary mb-2" />
                  <CardTitle className="text-xl">Possui um Código Vitalício?</CardTitle>
                  <CardDescription>
                    Insira seu código exclusivo para ativar o plano vitalício e desbloquear todos os recursos para sempre!
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-3">
                  <Input
                    placeholder="Seu código vitalício"
                    value={lifetimeCode}
                    onChange={(e) => setLifetimeCode(e.target.value)}
                    className="flex-grow"
                    disabled={loading}
                  />
                  <Button onClick={handleLifetimeCodeSubmit} disabled={loading || lifetimeCode.trim() === ''}>
                    Ativar Código
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};
