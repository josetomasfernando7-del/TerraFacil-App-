import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const CreateListing = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        toast({ title: "Acesso negado", description: "Faça login para publicar anúncios", variant: "destructive" });
        navigate("/auth");
      }
      setUser(session?.user ?? null);
    });
  }, [navigate, toast]);
  
  const [form, setForm] = useState({
    title: "",
    type: "Terreno",
    province: "",
    municipality: "",
    price: "",
    contact: "",
    description: "",
  });

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({ title: "Erro", description: "Você precisa estar logado", variant: "destructive" });
      return;
    }

    if (!form.title || !form.price || !form.contact || !form.province) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha título, preço, contato e província.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("listings").insert({
        title: form.title,
        type: form.type,
        province: form.province,
        municipality: form.municipality || null,
        price: form.price,
        contact: form.contact,
        description: form.description,
        user_id: user.id,
      });

      if (error) throw error;

      toast({
        title: "Anúncio publicado!",
        description: "Seu anúncio foi publicado com sucesso.",
      });
      
      setTimeout(() => navigate("/anuncios"), 1500);
    } catch (error: any) {
      toast({
        title: "Erro ao publicar",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-3xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Publicar Anúncio</CardTitle>
            <CardDescription>
              Preencha as informações abaixo para publicar seu terreno, fazenda ou casa
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Título do Anúncio *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Ex: Terreno 10 hectares perto de Waku-Kungo"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo de Propriedade *</Label>
                  <Select value={form.type} onValueChange={(value) => update("type", value)}>
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Terreno">Terreno</SelectItem>
                      <SelectItem value="Fazenda">Fazenda</SelectItem>
                      <SelectItem value="Casa">Casa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Preço (AOA) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={form.price}
                    onChange={(e) => update("price", e.target.value)}
                    placeholder="Ex: 10000000"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="province">Província *</Label>
                  <Input
                    id="province"
                    value={form.province}
                    onChange={(e) => update("province", e.target.value)}
                    placeholder="Ex: Cuanza Sul"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="municipality">Município</Label>
                  <Input
                    id="municipality"
                    value={form.municipality}
                    onChange={(e) => update("municipality", e.target.value)}
                    placeholder="Ex: Waku-Kungo"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contato (Telefone/WhatsApp) *</Label>
                <Input
                  id="contact"
                  value={form.contact}
                  onChange={(e) => update("contact", e.target.value)}
                  placeholder="Ex: +244 923 456 789"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição Detalhada</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={6}
                  placeholder="Descreva sua propriedade: localização exata, características, documentação, etc."
                />
              </div>

              <div className="bg-muted p-4 rounded-lg border border-border">
                <h3 className="font-semibold mb-2 text-foreground">⚠️ Dicas de Segurança</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Certifique-se que a documentação está em ordem</li>
                  <li>Forneça informações verdadeiras e verificáveis</li>
                  <li>Evite pagamentos antes de verificar a propriedade</li>
                  <li>Encontre-se em locais públicos para negociações</li>
                </ul>
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Publicando..." : "Publicar Anúncio"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/anuncios")}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateListing;
