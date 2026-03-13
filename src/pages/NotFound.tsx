import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { BottomNav } from "@/components/BottomNav";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center px-5">
          <h1 className="mb-4 text-4xl font-bold">404</h1>
          <p className="mb-4 text-xl text-muted-foreground">Oops! Página não encontrada</p>
          <button 
            onClick={() => navigate('/')}
            className="text-primary underline hover:text-primary/90"
          >
            Voltar para o Início
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default NotFound;
