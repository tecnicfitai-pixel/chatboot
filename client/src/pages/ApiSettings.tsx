import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { Loader2, Eye, EyeOff, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function ApiSettings() {
  const [, setLocation] = useLocation();
  const [showOpenAI, setShowOpenAI] = useState(false);
  const [showGemini, setShowGemini] = useState(false);
  const [formData, setFormData] = useState({
    openaiApiKey: "",
    geminiApiKey: "",
  });

  const { data: user } = trpc.auth.me.useQuery();
  const { data: apiKeys, isLoading } = trpc.apiKeys.get.useQuery(undefined, {
    enabled: !!user,
  });

  const saveMutation = trpc.apiKeys.save.useMutation({
    onSuccess: () => {
      toast.success("Claves API guardadas correctamente");
    },
    onError: (error: any) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  useEffect(() => {
    if (apiKeys) {
      setFormData({
        openaiApiKey: apiKeys.openaiApiKey || "",
        geminiApiKey: apiKeys.geminiApiKey || "",
      });
    }
  }, [apiKeys]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="container max-w-2xl">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Debes iniciar sesión para acceder a esta página.{" "}
              <Button
                variant="link"
                className="p-0 h-auto text-red-600 underline"
                onClick={() => setLocation("/registro")}
              >
                Inicia sesión aquí
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    saveMutation.mutate({
      openaiApiKey: formData.openaiApiKey || null,
      geminiApiKey: formData.geminiApiKey || null,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="container max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Configuración de APIs</h1>
          <p className="text-slate-600">
            Configura tus claves API personales para OpenAI y Google Gemini. Tus claves se almacenan de forma encriptada y segura.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Claves API Personales</CardTitle>
            <CardDescription>
              Cada clave se encripta y se almacena de forma segura. Solo tú puedes verlas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* OpenAI API Key */}
            <div className="space-y-2">
              <Label htmlFor="openaiApiKey">Clave API de OpenAI</Label>
              <p className="text-sm text-slate-500 mb-2">
                Obtén tu clave en{" "}
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  platform.openai.com/api-keys
                </a>
              </p>
              <div className="relative">
                <Input
                  id="openaiApiKey"
                  name="openaiApiKey"
                  type={showOpenAI ? "text" : "password"}
                  placeholder="sk-..."
                  value={formData.openaiApiKey}
                  onChange={handleChange}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowOpenAI(!showOpenAI)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showOpenAI ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {apiKeys?.openaiApiKey && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Check className="w-4 h-4" />
                  Clave configurada
                </div>
              )}
            </div>

            {/* Gemini API Key */}
            <div className="space-y-2">
              <Label htmlFor="geminiApiKey">Clave API de Google Gemini</Label>
              <p className="text-sm text-slate-500 mb-2">
                Obtén tu clave en{" "}
                <a
                  href="https://aistudio.google.com/app/apikeys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  aistudio.google.com/app/apikeys
                </a>
              </p>
              <div className="relative">
                <Input
                  id="geminiApiKey"
                  name="geminiApiKey"
                  type={showGemini ? "text" : "password"}
                  placeholder="AIza..."
                  value={formData.geminiApiKey}
                  onChange={handleChange}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowGemini(!showGemini)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showGemini ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {apiKeys?.geminiApiKey && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Check className="w-4 h-4" />
                  Clave configurada
                </div>
              )}
            </div>

            {/* Info Alert */}
            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Importante:</strong> Tus claves API se encriptan antes de almacenarse. Solo tú puedes usarlas. Nunca compartimos tus claves con terceros.
              </AlertDescription>
            </Alert>

            {/* Save Button */}
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar Claves"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
