import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload, CreditCard, Building2 } from "lucide-react";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: string;
  listingTitle: string;
  onSuccess: () => void;
}

const PAYMENT_INFO = {
  multicaixa: {
    name: "Multicaixa Express",
    phone: "947 534 597",
    holder: "José Tomas Fernando Capolo Lino"
  },
  transfer: {
    bank: "BFA",
    iban: "AO06 0000 5361 4330 3016 9",
    holder: "José Tomas Fernando Capolo Lino"
  }
};

export function PaymentModal({ open, onOpenChange, listingId, listingTitle, onSuccess }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"multicaixa" | "transfer">("multicaixa");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!referenceNumber.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira o número de referência da transação",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Utilizador não autenticado");

      let proofUrl = null;

      // Upload proof if provided
      if (proofFile) {
        const fileExt = proofFile.name.split('.').pop();
        const fileName = `${user.id}/${listingId}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(fileName, proofFile);

        if (uploadError) throw uploadError;
        proofUrl = fileName;
      }

      // Create payment request
      const { error } = await supabase
        .from('payment_requests')
        .insert({
          listing_id: listingId,
          user_id: user.id,
          payment_method: paymentMethod,
          amount: 1000,
          reference_number: referenceNumber.trim(),
          proof_url: proofUrl
        });

      if (error) throw error;

      toast({
        title: "Pedido enviado!",
        description: "O seu pedido de pagamento foi enviado para verificação. Será notificado quando for aprovado."
      });

      onSuccess();
      onOpenChange(false);
      setReferenceNumber("");
      setProofFile(null);
    } catch (error: any) {
      console.error("Payment request error:", error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao enviar pedido de pagamento",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Promover Anúncio Premium</DialogTitle>
          <DialogDescription>
            Destaque "{listingTitle}" por 1.000 AOA
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Payment Method Selection */}
          <div className="space-y-3">
            <Label>Método de Pagamento</Label>
            <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "multicaixa" | "transfer")}>
              <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50" onClick={() => setPaymentMethod("multicaixa")}>
                <RadioGroupItem value="multicaixa" id="multicaixa" />
                <CreditCard className="h-5 w-5 text-primary" />
                <Label htmlFor="multicaixa" className="cursor-pointer flex-1">Multicaixa Express</Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50" onClick={() => setPaymentMethod("transfer")}>
                <RadioGroupItem value="transfer" id="transfer" />
                <Building2 className="h-5 w-5 text-primary" />
                <Label htmlFor="transfer" className="cursor-pointer flex-1">Transferência Bancária</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Payment Details */}
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p className="font-medium text-sm">Dados para Pagamento:</p>
            {paymentMethod === "multicaixa" ? (
              <>
                <p className="text-sm"><span className="text-muted-foreground">Telefone:</span> {PAYMENT_INFO.multicaixa.phone}</p>
                <p className="text-sm"><span className="text-muted-foreground">Titular:</span> {PAYMENT_INFO.multicaixa.holder}</p>
              </>
            ) : (
              <>
                <p className="text-sm"><span className="text-muted-foreground">Banco:</span> {PAYMENT_INFO.transfer.bank}</p>
                <p className="text-sm"><span className="text-muted-foreground">IBAN:</span> {PAYMENT_INFO.transfer.iban}</p>
                <p className="text-sm"><span className="text-muted-foreground">Titular:</span> {PAYMENT_INFO.transfer.holder}</p>
              </>
            )}
            <p className="text-sm font-semibold text-primary mt-2">Valor: 1.000 AOA</p>
          </div>

          {/* Reference Number */}
          <div className="space-y-2">
            <Label htmlFor="reference">Número de Referência / Transação *</Label>
            <Input
              id="reference"
              placeholder="Ex: 123456789"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
          </div>

          {/* Proof Upload */}
          <div className="space-y-2">
            <Label htmlFor="proof">Comprovativo (opcional)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="proof"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                className="flex-1"
              />
              {proofFile && (
                <span className="text-xs text-muted-foreground truncate max-w-[100px]">
                  {proofFile.name}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Envie uma captura de ecrã ou PDF do comprovativo
            </p>
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                A enviar...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Enviar Pedido de Pagamento
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Após verificação, o seu anúncio será promovido automaticamente
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
