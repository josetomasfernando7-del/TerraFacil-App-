import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Trash2, Eye, Crown, Plus, Loader2, Clock } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PaymentModal } from "@/components/PaymentModal";

interface Listing {
  id: string;
  title: string;
  type: string;
  province: string;
  municipality: string | null;
  price: string;
  description: string;
  contact: string;
  is_premium: boolean | null;
  premium_expires_at: string | null;
  created_at: string | null;
}

interface PaymentRequest {
  listing_id: string;
  status: string;
}

const MyListings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [pendingPayments, setPendingPayments] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      fetchMyListings(session.user.id);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchMyListings = async (userId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Erro ao carregar anúncios",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setListings(data || []);
    }

    // Check for pending payment requests
    const { data: payments } = await supabase
      .from("payment_requests")
      .select("listing_id, status")
      .eq("user_id", userId)
      .eq("status", "pending");

    if (payments) {
      const pending: Record<string, boolean> = {};
      payments.forEach((p: PaymentRequest) => {
        pending[p.listing_id] = true;
      });
      setPendingPayments(pending);
    }

    setLoading(false);
  };

  const handlePromote = (listing: Listing) => {
    setSelectedListing(listing);
    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    if (user) {
      fetchMyListings(user.id);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const { error } = await supabase.from("listings").delete().eq("id", id);

    if (error) {
      toast({
        title: "Erro ao eliminar",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setListings(listings.filter((l) => l.id !== id));
      toast({
        title: "Anúncio eliminado",
        description: "O anúncio foi removido com sucesso.",
      });
    }
    setDeletingId(null);
  };

  const formatPrice = (price: string) => {
    const num = parseInt(price);
    if (isNaN(num)) return price;
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const isPremiumActive = (listing: Listing) => {
    if (!listing.is_premium || !listing.premium_expires_at) return false;
    return new Date(listing.premium_expires_at) > new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Meus Anúncios</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie seus {listings.length} anúncio{listings.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button onClick={() => navigate("/publicar")}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Anúncio
          </Button>
        </div>

        {listings.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Você ainda não tem anúncios publicados.
              </p>
              <Button onClick={() => navigate("/publicar")}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Anúncio
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {listings.map((listing) => (
              <Card
                key={listing.id}
                className={`transition-all ${
                  isPremiumActive(listing)
                    ? "border-2 border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/20"
                    : ""
                }`}
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-lg">{listing.title}</CardTitle>
                      {isPremiumActive(listing) && (
                        <Badge className="bg-yellow-500 text-yellow-950">
                          <Crown className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      )}
                      <Badge variant="secondary">{listing.type}</Badge>
                    </div>
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(listing.price)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-muted-foreground text-sm mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    {listing.province}
                    {listing.municipality && `, ${listing.municipality}`}
                  </div>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                    {listing.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/anuncio/${listing.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Ver
                    </Button>
                    {!isPremiumActive(listing) && (
                      pendingPayments[listing.id] ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled
                          className="border-orange-500 text-orange-600"
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Aguardando Verificação
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePromote(listing)}
                          className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                        >
                          <Crown className="w-4 h-4 mr-2" />
                          Destacar
                        </Button>
                      )
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Eliminar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Eliminar anúncio?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. O anúncio será
                            permanentemente removido.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(listing.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deletingId === listing.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Eliminar"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {selectedListing && (
        <PaymentModal
          open={paymentModalOpen}
          onOpenChange={setPaymentModalOpen}
          listingId={selectedListing.id}
          listingTitle={selectedListing.title}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default MyListings;
