import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Phone, Calendar, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface Listing {
  id: string;
  title: string;
  type: string;
  province: string;
  municipality: string | null;
  price: string;
  contact?: string;
  description: string;
  created_at: string;
  is_premium: boolean | null;
}

const ListingDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => { if (id) fetchListing(); }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) {
        setListing(null);
        return;
      }
      setListing(data);
    } catch (error: any) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  if (loading) return <p className="text-center mt-8">Carregando...</p>;
  if (!listing) return <p className="text-center mt-8">Anúncio não encontrado</p>;

  const formatPrice = (price: string) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(parseInt(price));
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('pt-AO', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen py-8 bg-background">
      <div className="max-w-5xl mx-auto px-4">
        <Button variant="ghost" onClick={() => navigate("/anuncios")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h1 className="text-3xl font-bold mb-4">{listing.title}</h1>
                <div className="flex flex-wrap gap-4 mb-6 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded font-medium">{listing.type}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4"/>
                    <span>{listing.province} • {listing.municipality}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4"/>
                    <span>Publicado em {formatDate(listing.created_at)}</span>
                  </div>
                </div>

                <div className="prose prose-sm max-w-none">
                  <h2 className="text-xl font-semibold mb-3">Descrição</h2>
                  <p className="whitespace-pre-line">{listing.description}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-24">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary mb-6">{formatPrice(listing.price)}</div>

                <div className="space-y-4">
                  {user && listing.contact ? (
                    <>
                      <Button className="w-full" size="lg" asChild>
                        <a href={`tel:${listing.contact}`}><Phone className="w-4 h-4 mr-2"/> Ligar</a>
                      </Button>
                      <Button variant="outline" className="w-full" size="lg" asChild>
                        <a href={`https://wa.me/${listing.contact.replace(/\s/g,'')}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                      </Button>
                    </>
                  ) : (
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <Lock className="w-8 h-8 mx-auto mb-2"/>
                      <p className="text-sm mb-3">Faça login para ver o contato</p>
                      <Button onClick={() => navigate("/auth")} className="w-full">Entrar / Criar Conta</Button>
                    </div>
                  )}
                </div>

                {user && listing.contact && (
                  <div className="mt-6 pt-6 border-t border-border">
                    <h3 className="font-semibold mb-3">Informações de Contato</h3>
                    <p>Telefone: <span>{listing.contact}</span></p>
                  </div>
                )}

                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2 text-sm">⚠️ Dicas de Segurança</h3>
                  <ul className="text-xs space-y-1">
                    <li>• Verifique os documentos da propriedade</li>
                    <li>• Visite o local pessoalmente</li>
                    <li>• Não faça pagamentos antecipados</li>
                    <li>• Use contratos formalizados</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
