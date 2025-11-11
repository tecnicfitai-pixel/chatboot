import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { LogOut, Settings } from "lucide-react";
import { Link } from "wouter";

export default function AuthButtons() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-600">
          {user.name || user.email}
        </span>
        <Link href="/configuracion-api">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            APIs
          </Button>
        </Link>
        <Button
          onClick={() => logout()}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Button
        onClick={() => (window.location.href = getLoginUrl())}
        variant="outline"
        size="sm"
      >
        Iniciar Sesión
      </Button>
      <Button
        onClick={() => (window.location.href = getLoginUrl())}
        size="sm"
        className="bg-blue-600 hover:bg-blue-700"
      >
        Registrarse
      </Button>
    </div>
  );
}
