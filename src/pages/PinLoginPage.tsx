import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { usePinStore } from '@/hooks/use-pin';
import { toast } from '@/hooks/use-toast';

export function PinLoginPage() {
  const { pin, unlock } = usePinStore();
  const [enteredPin, setEnteredPin] = useState('');

  const handleUnlock = () => {
    if (enteredPin === pin) {
      unlock();
      toast({ title: 'Desbloqueado!', description: 'Bem-vindo de volta.' });
    } else {
      toast({ title: 'PIN Incorreto', variant: 'destructive' });
      setEnteredPin('');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-12"
      >
        <div className="flex items-center gap-3 text-primary">
          <Wallet className="h-10 w-10" />
          <span className="text-3xl font-heading font-bold">Pocket Finance</span>
        </div>

        <div className="w-full max-w-sm flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <Lock className="h-8 w-8 text-muted-foreground" />
            <h1 className="text-xl font-semibold">Digite seu PIN</h1>
            <p className="text-muted-foreground text-sm">
              Para sua segurança, digite seu PIN para continuar.
            </p>
          </div>

          <InputOTP
            maxLength={6}
            value={enteredPin}
            onChange={setEnteredPin}
            onComplete={handleUnlock}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>

          <Button onClick={handleUnlock} className="w-full">
            Desbloquear
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
