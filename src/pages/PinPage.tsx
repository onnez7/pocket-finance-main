import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { usePinStore } from '@/hooks/use-pin';
import { toast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

export function PinPage() {
  const navigate = useNavigate();
  const { isPinEnabled, pin, enablePin, disablePin, setPin } = usePinStore();
  
  const [showSetPinDialog, setShowSetPinDialog] = useState(false);
  const [showConfirmDisableDialog, setShowConfirmDisableDialog] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [disableConfirmPin, setDisableConfirmPin] = useState('');

  const handleSetPin = () => {
    if (newPin.length !== 6) {
      toast({ title: 'Erro', description: 'O PIN deve ter 6 dígitos.', variant: 'destructive' });
      return;
    }
    if (newPin !== confirmPin) {
      toast({ title: 'Erro', description: 'Os PINs não correspondem.', variant: 'destructive' });
      return;
    }
    setPin(newPin);
    enablePin();
    toast({ title: 'Sucesso', description: 'PIN de segurança ativado.' });
    setShowSetPinDialog(false);
    setNewPin('');
    setConfirmPin('');
  };

  const handleDisablePin = () => {
    if (disableConfirmPin !== pin) {
      toast({ title: 'Erro', description: 'PIN incorreto.', variant: 'destructive' });
      return;
    }
    disablePin();
    toast({ title: 'Sucesso', description: 'PIN de segurança desativado.' });
    setShowConfirmDisableDialog(false);
    setDisableConfirmPin('');
  };

  const handleToggleChange = (checked: boolean) => {
    if (checked) {
      setShowSetPinDialog(true);
    } else {
      setShowConfirmDisableDialog(true);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-12 pb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-xl font-heading font-bold">PIN de Segurança</h1>
      </header>

      <main className="px-5 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-card border border-border flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Ativar PIN</p>
              <p className="text-xs text-muted-foreground">
                {isPinEnabled ? 'Seu aplicativo está protegido por PIN.' : 'Proteja seu aplicativo com um PIN.'}
              </p>
            </div>
          </div>
          <Switch
            checked={isPinEnabled}
            onCheckedChange={handleToggleChange}
          />
        </motion.div>
      </main>

      {/* Set PIN Dialog */}
      <Dialog open={showSetPinDialog} onOpenChange={setShowSetPinDialog}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>Configurar Novo PIN</DialogTitle>
            <DialogDescription>
              Digite um PIN de 6 dígitos para proteger seu aplicativo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-pin">Novo PIN</Label>
              <InputOTP id="new-pin" maxLength={6} value={newPin} onChange={setNewPin}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pin">Confirmar PIN</Label>
              <InputOTP id="confirm-pin" maxLength={6} value={confirmPin} onChange={setConfirmPin}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSetPinDialog(false)}>Cancelar</Button>
            <Button onClick={handleSetPin}>Salvar PIN</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Confirm Disable PIN Dialog */}
      <Dialog open={showConfirmDisableDialog} onOpenChange={setShowConfirmDisableDialog}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>Desativar PIN</DialogTitle>
            <DialogDescription>
              Digite seu PIN atual para desativar a proteção.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="disable-pin">PIN Atual</Label>
            <InputOTP id="disable-pin" maxLength={6} value={disableConfirmPin} onChange={setDisableConfirmPin}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDisableDialog(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDisablePin}>Desativar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
