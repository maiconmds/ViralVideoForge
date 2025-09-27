import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Key, Save, Check, AlertCircle, Eye, EyeOff, ArrowLeft, Home } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Configuration() {
  const [apiKeys, setApiKeys] = useState({
    googleStudio: "",
    youtube: "", 
    openRouter: ""
  });
  const [showKeys, setShowKeys] = useState({
    googleStudio: false,
    youtube: false,
    openRouter: false
  });
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  const saveKeysMutation = useMutation({
    mutationFn: async (keys: any) => {
      const response = await apiRequest("POST", "/api/configuration", keys);
      return response.json();
    },
    onSuccess: () => {
      setSaved(true);
      // Save to localStorage for persistence
      localStorage.setItem('viragen_api_keys', JSON.stringify(apiKeys));
      toast({
        title: "Configuração salva!",
        description: "As chaves de API foram salvas com sucesso",
      });
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações",
        variant: "destructive"
      });
    }
  });

  const loadKeysMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("GET", "/api/configuration", {});
      return response.json();
    },
    onSuccess: (data) => {
      setApiKeys(data.keys);
    }
  });

  useEffect(() => {
    // First try to load from localStorage
    const savedKeys = localStorage.getItem('viragen_api_keys');
    if (savedKeys) {
      try {
        setApiKeys(JSON.parse(savedKeys));
      } catch (error) {
        console.error('Error parsing saved keys:', error);
      }
    }
    // Then try to load from server (this will be masked for security)
    loadKeysMutation.mutate();
  }, []);

  const handleSaveKeys = () => {
    if (!apiKeys.googleStudio || !apiKeys.youtube || !apiKeys.openRouter) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todas as chaves de API",
        variant: "destructive"
      });
      return;
    }
    saveKeysMutation.mutate(apiKeys);
  };

  const toggleKeyVisibility = (key: keyof typeof showKeys) => {
    setShowKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleKeyChange = (key: keyof typeof apiKeys, value: string) => {
    setApiKeys(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  return (
    <div className="min-h-screen bg-dark text-white font-sans">
      {/* Header */}
      <header className="bg-surface border-b border-surfaceLight px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/">
              <button className="w-10 h-10 bg-surfaceLight hover:bg-gray-600 rounded-lg flex items-center justify-center transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-300" />
              </button>
            </Link>
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Key className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Configuração de APIs</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Card className="bg-surface border-surfaceLight">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-primary" />
              <span>Chaves de API</span>
            </CardTitle>
            <p className="text-sm text-gray-400">
              Configure suas chaves de API para ativar todas as funcionalidades do ViraGen
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Google Studio API */}
            <div className="space-y-2">
              <Label htmlFor="google-studio" className="text-sm font-medium flex items-center space-x-2">
                <span>Google Studio API (Gemini)</span>
                <AlertCircle className="w-4 h-4 text-yellow-500" />
              </Label>
              <div className="relative">
                <Input
                  id="google-studio"
                  data-testid="input-google-studio"
                  type={showKeys.googleStudio ? "text" : "password"}
                  value={apiKeys.googleStudio}
                  onChange={(e) => handleKeyChange("googleStudio", e.target.value)}
                  placeholder="AIzaSyD_your_google_studio_api_key_here"
                  className="bg-surfaceLight border-gray-600 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleKeyVisibility("googleStudio")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  data-testid="toggle-google-studio"
                >
                  {showKeys.googleStudio ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Usado para análise de conteúdo e geração de scripts com IA
              </p>
            </div>

            {/* YouTube API */}
            <div className="space-y-2">
              <Label htmlFor="youtube-api" className="text-sm font-medium flex items-center space-x-2">
                <span>YouTube Data API v3</span>
                <AlertCircle className="w-4 h-4 text-yellow-500" />
              </Label>
              <div className="relative">
                <Input
                  id="youtube-api"
                  data-testid="input-youtube"
                  type={showKeys.youtube ? "text" : "password"}
                  value={apiKeys.youtube}
                  onChange={(e) => handleKeyChange("youtube", e.target.value)}
                  placeholder="AIzaSyD_your_youtube_api_key_here"
                  className="bg-surfaceLight border-gray-600 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleKeyVisibility("youtube")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  data-testid="toggle-youtube"
                >
                  {showKeys.youtube ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Usado para analisar canais e obter dados de vídeos virais
              </p>
            </div>

            {/* OpenRouter API */}
            <div className="space-y-2">
              <Label htmlFor="openrouter-api" className="text-sm font-medium flex items-center space-x-2">
                <span>OpenRouter API</span>
                <AlertCircle className="w-4 h-4 text-yellow-500" />
              </Label>
              <div className="relative">
                <Input
                  id="openrouter-api"
                  data-testid="input-openrouter"
                  type={showKeys.openRouter ? "text" : "password"}
                  value={apiKeys.openRouter}
                  onChange={(e) => handleKeyChange("openRouter", e.target.value)}
                  placeholder="sk-or-v1-your_openrouter_api_key_here"
                  className="bg-surfaceLight border-gray-600 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleKeyVisibility("openRouter")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  data-testid="toggle-openrouter"
                >
                  {showKeys.openRouter ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Usado para geração avançada de conteúdo e análise alternativa
              </p>
            </div>

            {/* Save Button */}
            <div className="pt-6 border-t border-surfaceLight space-y-4">
              <Button
                onClick={handleSaveKeys}
                disabled={saveKeysMutation.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-white"
                data-testid="button-save-keys"
              >
                {saveKeysMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    <span>Salvando...</span>
                  </>
                ) : saved ? (
                  <>
                    <Check className="mr-2 w-4 h-4" />
                    <span>Configuração Salva!</span>
                  </>
                ) : (
                  <>
                    <Save className="mr-2 w-4 h-4" />
                    <span>Salvar Configuração</span>
                  </>
                )}
              </Button>
              
              <Link href="/">
                <Button
                  variant="outline"
                  className="w-full border-surfaceLight text-gray-300 hover:bg-surfaceLight"
                  data-testid="button-back-home"
                >
                  <Home className="mr-2 w-4 h-4" />
                  <span>Voltar ao Início</span>
                </Button>
              </Link>
            </div>

            {/* Info Card */}
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4">
                <h4 className="text-sm font-medium text-primary mb-2">Como obter suas chaves de API:</h4>
                <ul className="text-xs text-gray-300 space-y-1">
                  <li>• <strong>Google Studio:</strong> console.cloud.google.com → APIs & Services → Credentials</li>
                  <li>• <strong>YouTube API:</strong> console.cloud.google.com → YouTube Data API v3</li>
                  <li>• <strong>OpenRouter:</strong> openrouter.ai/keys</li>
                </ul>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}