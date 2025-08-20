import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Copy, Info, Lightbulb, Check, Youtube, ClipboardType } from "lucide-react";

interface ChannelInputProps {
  onComplete: (data: any) => void;
}

export default function ChannelInput({ onComplete }: ChannelInputProps) {
  const [channelUrl, setChannelUrl] = useState("");
  const { toast } = useToast();

  const createProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/projects", data);
      return response.json();
    }
  });

  const analyzeChannelMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/analyze-channel", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Canal analisado com sucesso!",
        description: `Encontrados ${data.viralVideos.length} vídeos virais`,
      });
      onComplete({
        projectId: createProjectMutation.data?.id,
        channelAnalysis: data
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro na análise",
        description: "Não foi possível analisar o canal. Verifique o URL.",
        variant: "destructive"
      });
    }
  });

  const handleAnalyzeChannel = async () => {
    if (!channelUrl.trim()) {
      toast({
        title: "URL obrigatório",
        description: "Por favor, insira o link do canal",
        variant: "destructive"
      });
      return;
    }

    try {
      // First create project
      const project = await createProjectMutation.mutateAsync({
        name: `Análise Canal ${new Date().toLocaleDateString()}`,
        channelUrl: channelUrl.trim()
      });

      // Then analyze channel
      await analyzeChannelMutation.mutateAsync({
        channelUrl: channelUrl.trim(),
        projectId: project.id
      });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setChannelUrl(text);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível acessar a área de transferência",
        variant: "destructive"
      });
    }
  };

  const exampleChannels = [
    { name: "@PodcastFlow", description: "Canal de Podcast" },
    { name: "@TechReview", description: "Reviews de Tecnologia" }
  ];

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Input Section */}
      <div className="lg:col-span-2">
        <Card className="bg-surface border-surfaceLight">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                <Youtube className="text-primary text-xl" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Analisar Canal do YouTube</h3>
                <p className="text-gray-400 text-sm">Cole o link do canal para analisar os vídeos mais virais</p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-300">
                Link do Canal
              </label>
              <div className="relative">
                <Input
                  type="url"
                  placeholder="https://www.youtube.com/@nomedocanal"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="w-full bg-surfaceLight border-gray-600 text-white placeholder-gray-500 pr-12"
                />
                <button
                  onClick={pasteFromClipboard}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary hover:text-blue-400 transition-colors"
                >
                  <ClipboardType className="w-4 h-4" />
                </button>
              </div>

              <Button
                onClick={handleAnalyzeChannel}
                disabled={analyzeChannelMutation.isPending || createProjectMutation.isPending}
                className="w-full bg-primary hover:bg-blue-700 text-white font-medium py-3"
              >
                {analyzeChannelMutation.isPending || createProjectMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    <span>Analisando Canal...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                    <span>Analisar Canal</span>
                  </>
                )}
              </Button>
            </div>

            {/* API Information */}
            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Info className="text-blue-400 mt-1 flex-shrink-0" size={16} />
                <div>
                  <h4 className="font-medium text-blue-300 mb-1">Como funciona?</h4>
                  <p className="text-sm text-blue-200">
                    Utilizamos a API do YouTube Data v3 para coletar informações dos vídeos e a API do Google Gemini para analisar o conteúdo.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview/Help Section */}
      <div className="space-y-6">
        {/* Quick Tips */}
        <Card className="bg-surface border-surfaceLight">
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4 flex items-center">
              <Lightbulb className="text-warning mr-2" size={20} />
              Dicas Rápidas
            </h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start space-x-2">
                <Check className="text-success mt-1 flex-shrink-0" size={12} />
                <span>Use canais com pelo menos 10 vídeos para melhor análise</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="text-success mt-1 flex-shrink-0" size={12} />
                <span>O sistema analisará os últimos 50 vídeos publicados</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="text-success mt-1 flex-shrink-0" size={12} />
                <span>Canais em português terão melhor precisão</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Example Channels */}
        <Card className="bg-surface border-surfaceLight">
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4">Canais Exemplo</h4>
            <div className="space-y-3">
              {exampleChannels.map((channel, index) => (
                <button
                  key={index}
                  onClick={() => setChannelUrl(`https://www.youtube.com/${channel.name}`)}
                  className="w-full text-left p-3 bg-surfaceLight hover:bg-gray-600 rounded-lg transition-colors text-sm group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">{channel.name}</span>
                    <Copy className="text-gray-500 group-hover:text-primary" size={16} />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{channel.description}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
