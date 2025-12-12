import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-angola.jpg";
import { Home, Search, Shield } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/70" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            TerraFácil Angola
          </h1>
          <p className="text-xl md:text-2xl text-white/95 mb-8">
            Encontre terrenos, fazendas e casas em todo o país
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="default"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
              onClick={() => navigate("/anuncios")}
            >
              Ver Anúncios
            </Button>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate("/publicar")}
            >
              Publicar Anúncio
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-foreground">
            Como Funciona
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Search className="w-10 h-10" />}
              title="Pesquisa Fácil"
              description="Encontre propriedades por província, município e tipo. Filtros intuitivos para sua busca perfeita."
            />
            <FeatureCard
              icon={<Home className="w-10 h-10" />}
              title="Publicar Grátis"
              description="Formulário simples para adicionar fotos, localização e informações de contato. Publique em minutos."
            />
            <FeatureCard
              icon={<Shield className="w-10 h-10" />}
              title="Transações Seguras"
              description="Dicas e avisos sobre verificação de documentos e negociação segura com vendedores."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-muted">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            Pronto para Começar?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Publique seu anúncio agora e alcance milhares de potenciais compradores em Angola
          </p>
          <Button 
            size="lg"
            onClick={() => navigate("/publicar")}
            className="font-semibold"
          >
            Publicar Anúncio Grátis
          </Button>
        </div>
      </section>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className="bg-card p-8 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
      <div className="text-primary mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-3 text-card-foreground">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
};

export default Index;
