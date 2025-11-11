import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { Loader2, Copy, Download } from "lucide-react";
import { toast } from "sonner";

export default function CodeGenerator() {
  const [prompt, setPrompt] = useState("");
  const [platform, setPlatform] = useState<"web" | "android" | "ios">("web");
  const [engine, setEngine] = useState<"openai" | "gemini" | "ollama">("openai");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  const generateMutation = trpc.codeGenerator.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedCode(data.code);
      toast.success("Código generado exitosamente");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Por favor, ingresa una descripción");
      return;
    }

    generateMutation.mutate({
      prompt,
      platform,
      engine,
    });
  };

  const handleCopyCode = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      toast.success("Código copiado al portapapeles");
    }
  };

  const handleDownloadCode = () => {
    if (generatedCode) {
      const element = document.createElement("a");
      const file = new Blob([generatedCode], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = `generated_code_${platform}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("Código descargado");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="container max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Generador de Código</h1>
          <p className="text-lg text-slate-600">
            Genera código multiplataforma usando IA. Elige tu motor preferido y plataforma objetivo.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Formulario */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Configuración</CardTitle>
                <CardDescription>Configura los parámetros para la generación de código</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Prompt */}
                <div className="space-y-2">
                  <Label htmlFor="prompt">Descripción de la Aplicación</Label>
                  <Textarea
                    id="prompt"
                    placeholder="Describe la aplicación que deseas crear. Incluye detalles sobre funcionalidades, diseño, y requisitos específicos..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-32"
                  />
                </div>

                {/* Plataforma */}
                <div className="space-y-3">
                  <Label>Plataforma Objetivo</Label>
                  <RadioGroup value={platform} onValueChange={(value) => setPlatform(value as "web" | "android" | "ios")}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="web" id="web" />
                      <Label htmlFor="web" className="font-normal cursor-pointer">
                        Web (React + TypeScript)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="android" id="android" />
                      <Label htmlFor="android" className="font-normal cursor-pointer">
                        Android (Kotlin + Jetpack Compose)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ios" id="ios" />
                      <Label htmlFor="ios" className="font-normal cursor-pointer">
                        iOS (Swift + SwiftUI)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Motor de IA */}
                <div className="space-y-3">
                  <Label>Motor de IA</Label>
                  <RadioGroup value={engine} onValueChange={(value) => setEngine(value as "openai" | "gemini" | "ollama")}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="openai" id="openai" />
                      <Label htmlFor="openai" className="font-normal cursor-pointer">
                        OpenAI GPT-4 (Online - Mejor calidad)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="gemini" id="gemini" />
                      <Label htmlFor="gemini" className="font-normal cursor-pointer">
                        Google Gemini (Online - Muy competente)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ollama" id="ollama" disabled />
                      <Label htmlFor="ollama" className="font-normal cursor-pointer opacity-50">
                        Ollama Local (Offline - En desarrollo)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Botón Generar */}
                <Button
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending || !prompt.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    "Generar Código"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Panel de Código Generado */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Código Generado</CardTitle>
                <CardDescription>
                  {generatedCode ? "Código listo para usar" : "El código aparecerá aquí"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {generatedCode ? (
                  <>
                    <div className="bg-slate-900 text-slate-100 p-4 rounded-lg max-h-96 overflow-y-auto font-mono text-sm">
                      <pre>{generatedCode.substring(0, 500)}...</pre>
                    </div>
                    <div className="space-y-2">
                      <Button
                        onClick={handleCopyCode}
                        variant="outline"
                        className="w-full"
                        size="sm"
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copiar
                      </Button>
                      <Button
                        onClick={handleDownloadCode}
                        variant="outline"
                        className="w-full"
                        size="sm"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Descargar
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <p>Genera código para verlo aquí</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
