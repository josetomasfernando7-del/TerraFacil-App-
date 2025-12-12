import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [processing, setProcessing] = useState(true);
  const listingId = searchParams.get("listing_id");
  const stripeSessionId = searchParams.get("session_id");

  useEffect(() => {
    const upgradeListing = async () => {
      if (!listingId) {
        toast({
          title: "Erro",
          description: "ID do anúncio não encontrado.",
          variant: "destructive",
        });
        setProcessing(false);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          throw new Error("Usuário não autenticado");
        }

        const { error } = await supabase.functions.invoke("upgrade-listing", {
          body: { 
            listingId,
            sessionId: stripeSessionId // Pass Stripe session ID for verification
          },
        });

        if (error) throw error;

        toast({
          title: "Anúncio Premium Ativado!",
          description: "Seu anúncio agora tem destaque premium por 30 dias.",
        });
      } catch (error: any) {
        console.error("Error upgrading listing:", error);
        toast({
          title: "Erro ao processar pagamento",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setProcessing(false);
      }
    };

    upgradeListing();
  }, [listingId, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {processing ? (
            <>
              <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin mb-4" />
              <CardTitle>Processando pagamento...</CardTitle>
              <CardDescription>
                Aguarde enquanto ativamos seu anúncio premium
              </CardDescription>
            </>
          ) : (
            <>
              <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
              <CardTitle>Pagamento Confirmado!</CardTitle>
              <CardDescription>
                Seu anúncio agora está em destaque com badge Premium
              </CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="text-sm font-medium">Recursos Premium Ativados:</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Badge "Premium" destacado</li>
              <li>Cor diferenciada no card</li>
              <li>Maior visibilidade nos resultados</li>
              <li>Válido por 30 dias</li>
            </ul>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => navigate(`/anuncio/${listingId}`)}
              className="flex-1"
              disabled={processing}
            >
              Ver Anúncio
            </Button>
            <Button
              onClick={() => navigate("/anuncios")}
              variant="outline"
              className="flex-1"
              disabled={processing}
            >
              Ver Todos
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
