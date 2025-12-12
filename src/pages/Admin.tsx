import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Loader2, 
  Check, 
  X, 
  Eye, 
  CreditCard, 
  Building2,
  RefreshCw,
  Shield
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PaymentRequest {
  id: string;
  listing_id: string;
  user_id: string;
  payment_method: string;
  amount: number;
  status: string;
  proof_url: string | null;
  reference_number: string | null;
  created_at: string;
  listing?: {
    title: string;
    province: string;
  };
  profile?: {
    email: string;
    full_name: string | null;
  };
}

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);

  // Check admin role from database using the has_role function
  const checkAdminRole = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();
    
    return !error && data !== null;
  };

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      
      // Check admin role from database
      const hasAdminRole = await checkAdminRole(session.user.id);
      setIsAdmin(hasAdminRole);
      
      if (hasAdminRole) {
        fetchPaymentRequests();
      }
      setLoading(false);
    };

    checkAuth();
  }, [navigate]);

  const fetchPaymentRequests = async () => {
    setLoading(true);
    
    // Fetch payment requests
    const { data: requestsData, error } = await supabase
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching requests:", error);
      setLoading(false);
      return;
    }

    // Fetch related listings and profiles
    const enrichedRequests: PaymentRequest[] = await Promise.all(
      (requestsData || []).map(async (request) => {
        // Get listing info
        const { data: listingData } = await supabase
          .from("listings")
          .select("title, province")
          .eq("id", request.listing_id)
          .maybeSingle();

        // Get profile info
        const { data: profileData } = await supabase
          .from("profiles")
          .select("email, full_name")
          .eq("id", request.user_id)
          .maybeSingle();

        return {
          ...request,
          listing: listingData || undefined,
          profile: profileData || undefined
        };
      })
    );

    setRequests(enrichedRequests);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!selectedRequest || !actionType) return;
    
    setProcessing(selectedRequest.id);
    
    try {
      if (actionType === "approve") {
        // Update payment request status
        const { error: updateError } = await supabase
          .from("payment_requests")
          .update({ 
            status: "approved",
            reviewed_at: new Date().toISOString(),
            reviewed_by: user?.id
          })
          .eq("id", selectedRequest.id);

        if (updateError) throw updateError;

        // Upgrade the listing to premium
        const premiumExpiry = new Date();
        premiumExpiry.setDate(premiumExpiry.getDate() + 30);

        const { error: listingError } = await supabase
          .from("listings")
          .update({
            is_premium: true,
            premium_expires_at: premiumExpiry.toISOString()
          })
          .eq("id", selectedRequest.listing_id);

        if (listingError) throw listingError;

        toast({
          title: "Pagamento aprovado!",
          description: "O anúncio foi promovido para premium por 30 dias."
        });
      } else {
        // Reject payment
        const { error } = await supabase
          .from("payment_requests")
          .update({ 
            status: "rejected",
            reviewed_at: new Date().toISOString(),
            reviewed_by: user?.id
          })
          .eq("id", selectedRequest.id);

        if (error) throw error;

        toast({
          title: "Pagamento rejeitado",
          description: "O pedido foi marcado como rejeitado."
        });
      }

      fetchPaymentRequests();
    } catch (error: any) {
      console.error("Action error:", error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao processar ação",
        variant: "destructive"
      });
    } finally {
      setProcessing(null);
      setSelectedRequest(null);
      setActionType(null);
    }
  };

  const openProof = async (proofUrl: string, userId: string) => {
    const { data } = await supabase.storage
      .from("payment-proofs")
      .createSignedUrl(proofUrl, 60);
    
    if (data?.signedUrl) {
      window.open(data.signedUrl, "_blank");
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Pendente</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Aprovado</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Rejeitado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Acesso Restrito</h2>
            <p className="text-muted-foreground">
              Esta área é apenas para administradores.
            </p>
            <Button onClick={() => navigate("/")} className="mt-4">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === "pending");
  const processedRequests = requests.filter(r => r.status !== "pending");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Shield className="w-8 h-8" />
              Painel Admin
            </h1>
            <p className="text-muted-foreground mt-1">
              Gerencie os pedidos de pagamento
            </p>
          </div>
          <Button variant="outline" onClick={fetchPaymentRequests}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
        </div>

        {/* Pending Payments */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Badge className="bg-yellow-500">{pendingRequests.length}</Badge>
            Pagamentos Pendentes
          </h2>
          
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Nenhum pagamento pendente de verificação.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingRequests.map((request) => (
                <Card key={request.id} className="border-yellow-200 bg-yellow-50/30">
                  <CardHeader className="pb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div>
                        <CardTitle className="text-lg">
                          {request.listing?.title || "Anúncio #" + request.listing_id.slice(0, 8)}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {request.profile?.email || request.user_id.slice(0, 8)}
                          {request.profile?.full_name && ` (${request.profile.full_name})`}
                        </p>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-1">
                        <p className="text-sm flex items-center gap-2">
                          {request.payment_method === "multicaixa" ? (
                            <CreditCard className="w-4 h-4" />
                          ) : (
                            <Building2 className="w-4 h-4" />
                          )}
                          {request.payment_method === "multicaixa" ? "Multicaixa Express" : "Transferência Bancária"}
                        </p>
                        <p className="text-sm">
                          <span className="text-muted-foreground">Referência:</span>{" "}
                          <strong>{request.reference_number || "N/A"}</strong>
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="text-muted-foreground">Valor:</span>{" "}
                          <strong>{request.amount.toLocaleString("pt-AO")} AOA</strong>
                        </p>
                        <p className="text-sm">
                          <span className="text-muted-foreground">Data:</span>{" "}
                          {formatDate(request.created_at)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {request.proof_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openProof(request.proof_url!, request.user_id)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Comprovativo
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedRequest(request);
                          setActionType("approve");
                        }}
                        disabled={processing === request.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {processing === request.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Aprovar
                          </>
                        )}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setSelectedRequest(request);
                          setActionType("reject");
                        }}
                        disabled={processing === request.id}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Rejeitar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Processed Payments */}
        {processedRequests.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Histórico de Pagamentos</h2>
            <div className="grid gap-4">
              {processedRequests.map((request) => (
                <Card key={request.id} className="opacity-75">
                  <CardContent className="py-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <p className="font-medium">
                          {request.listing?.title || "Anúncio #" + request.listing_id.slice(0, 8)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {request.reference_number} • {formatDate(request.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {request.amount.toLocaleString("pt-AO")} AOA
                        </span>
                        {getStatusBadge(request.status)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!selectedRequest && !!actionType} onOpenChange={() => {
        setSelectedRequest(null);
        setActionType(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionType === "approve" ? "Aprovar Pagamento?" : "Rejeitar Pagamento?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionType === "approve" 
                ? "O anúncio será promovido para premium por 30 dias."
                : "O pedido será marcado como rejeitado."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleAction}
              className={actionType === "approve" ? "bg-green-600 hover:bg-green-700" : "bg-destructive"}
            >
              {actionType === "approve" ? "Aprovar" : "Rejeitar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
