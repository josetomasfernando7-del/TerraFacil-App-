import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, LogIn, LogOut, User } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logout realizado",
      description: "Até breve!",
    });
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="cursor-pointer" onClick={() => navigate("/")}>
            <h1 className="text-2xl font-bold text-primary">TerraFácil</h1>
            <p className="text-xs text-muted-foreground">Angola • Imobiliária</p>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={isActive("/") ? "default" : "ghost"}
              onClick={() => navigate("/")}
            >
              Início
            </Button>
            <Button
              variant={isActive("/anuncios") ? "default" : "ghost"}
              onClick={() => navigate("/anuncios")}
            >
              Anúncios
            </Button>
            {user ? (
              <>
                <Button
                  variant={isActive("/meus-anuncios") ? "default" : "ghost"}
                  onClick={() => navigate("/meus-anuncios")}
                >
                  <User className="w-4 h-4 mr-2" />
                  Meus Anúncios
                </Button>
                <Button
                  onClick={() => navigate("/publicar")}
                  className="ml-2"
                >
                  Publicar
                </Button>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="ml-2"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </>
            ) : (
              <Button
                onClick={() => navigate("/auth")}
                className="ml-2"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Entrar
              </Button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 flex flex-col gap-2 pb-2">
            <Button
              variant={isActive("/") ? "default" : "ghost"}
              onClick={() => {
                navigate("/");
                setMobileMenuOpen(false);
              }}
              className="w-full"
            >
              Início
            </Button>
            <Button
              variant={isActive("/anuncios") ? "default" : "ghost"}
              onClick={() => {
                navigate("/anuncios");
                setMobileMenuOpen(false);
              }}
              className="w-full"
            >
              Anúncios
            </Button>
            {user ? (
              <>
                <Button
                  variant={isActive("/meus-anuncios") ? "default" : "ghost"}
                  onClick={() => {
                    navigate("/meus-anuncios");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                >
                  <User className="w-4 h-4 mr-2" />
                  Meus Anúncios
                </Button>
                <Button
                  onClick={() => {
                    navigate("/publicar");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                >
                  Publicar
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  navigate("/auth");
                  setMobileMenuOpen(false);
                }}
                className="w-full"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Entrar
              </Button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
