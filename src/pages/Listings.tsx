import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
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

const Listings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterProvince, setFilterProvince] = useState("all");

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("is_premium", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setListings(data || []);
    } catch (error: any) {
      toast({
        title: "Erro ao carregar anúncios",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredListings = listings.filter((listing) => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || listing.type === filterType;
    const matchesProvince = filterProvince === "all" || listing.province === filterProvince;
    
    return matchesSearch && matchesType && matchesProvince;
  });

  const formatPrice = (price: string) => {
    const num = parseInt(price);
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(num);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Carregando anúncios...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-foreground">Anúncios Recentes</h1>

        {/* Filters */}
        <div className="bg-card p-6 rounded-lg shadow-sm border border-border mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <Input
              placeholder="Pesquisar anúncios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="Terreno">Terreno</SelectItem>
                <SelectItem value="Fazenda">Fazenda</SelectItem>
                <SelectItem value="Casa">Casa</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterProvince} onValueChange={setFilterProvince}>
              <SelectTrigger>
                <SelectValue placeholder="Província" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as províncias</SelectItem>
                <SelectItem value="Luanda">Luanda</SelectItem>
                <SelectItem value="Cuanza Sul">Cuanza Sul</SelectItem>
                <SelectItem value="Huambo">Huambo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid gap-6">
          {filteredListings.length === 0 ? (
            <div className="bg-card p-8 rounded-lg text-center border border-border">
              <p className="text-muted-foreground">Nenhum anúncio encontrado com esses filtros.</p>
            </div>
          ) : (
            filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onView={() => navigate(`/anuncio/${listing.id}`)}
                formatPrice={formatPrice}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface ListingCardProps {
  listing: Listing;
  onView: () => void;
  formatPrice: (price: string) => string;
}

const ListingCard = ({ listing, onView, formatPrice }: ListingCardProps) => {
  return (
    <article className="bg-card p-6 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-48 h-40 bg-muted rounded-lg flex items-center justify-center">
          <span className="text-muted-foreground">Foto</span>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-xl font-semibold text-card-foreground mb-2">{listing.title}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="bg-primary/10 text-primary px-2 py-1 rounded">{listing.type}</span>
                <MapPin className="w-4 h-4" />
                <span>{listing.province} • {listing.municipality}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{formatPrice(listing.price)}</div>
            </div>
          </div>
          
          <p className="text-muted-foreground mb-4 line-clamp-2">{listing.description}</p>
          
          <div className="flex flex-wrap gap-3">
            <Button onClick={onView}>Ver Detalhes</Button>
            {listing.contact && (
              <Button variant="outline" asChild>
                <a href={`tel:${listing.contact}`}>
                  <Phone className="w-4 h-4 mr-2" />
                  Ligar
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default Listings;
