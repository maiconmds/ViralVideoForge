import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Settings, Wand2 } from "lucide-react";

interface VideoConfigurationProps {
  projectId: string;
  projectData: any;
  onComplete: (data: any) => void;
}

export default function VideoConfiguration({ projectId, projectData, onComplete }: VideoConfigurationProps) {
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [selectedTitle, setSelectedTitle] = useState<any>(null);
  const [generatedTitles, setGeneratedTitles] = useState<any[]>([]);
  
  const { toast } = useToast();

  const generateTitlesMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-titles", data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedTitles(data.titles);
      if (data.titles.length > 0) {
        setSelectedTitle(data.titles[0]);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Erro na geração",
        description: "Não foi possível gerar os títulos",
        variant: "destructive"
      });
    }
  });

  const generateContentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-content", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Conteúdo gerado com sucesso!",
        description: `Script criado com ${data.scriptSegments.length} segmentos`,
      });
      onComplete({ 
        generatedContent: data,
        selectedTitle: selectedTitle.title,
        selectedDuration
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro na geração",
        description: "Não foi possível gerar o conteúdo",
        variant: "destructive"
      });
    }
  });

  // Generate titles when component mounts
  useState(() => {
    if (generatedTitles.length === 0) {
      generateTitlesMutation.mutate({
        projectId,
        topic: "produtividade e desenvolvimento pessoal"
      });
    }
  });

  const durations = [
    { value: 30, label: "0:30" },
    { value: 62, label: "1:02" },
    { value: 300, label: "5m" },
    { value: 600, label: "10m" },
    { value: 1200, label: "20m" },
    { value: 1800, label: "30m" },
    { value: 2400, label: "40m" },
    { value: 3600, label: "1h" },
    { value: 4800, label: "1:20" },
    { value: 7200, label: "2h" }
  ];

  const defaultTitles = [
    {
      title: "15 Estratégias Secretas que Triplicaram Minha Produtividade",
      viralScore: 92,
      ctrEstimate: 8.5,
      pattern: "Lista + Números"
    },
    {
      title: "Como Transformei Minha Vida em 30 Dias (Resultados Chocantes)",
      viralScore: 89,
      ctrEstimate: 7.8,
      pattern: "Transformação + Urgência"
    },
    {
      title: "O Método que 99% das Pessoas Não Conhece (Mas Deveria)",
      viralScore: 85,
      ctrEstimate: 7.2,
      pattern: "Escassez + Exclusividade"
    }
  ];

  const titlesToShow = generatedTitles.length > 0 ? generatedTitles : defaultTitles;

  const handleGenerateContent = () => {
    if (!selectedTitle) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, selecione um título",
        variant: "destructive"
      });
      return;
    }

    generateContentMutation.mutate({
      projectId,
      selectedTitle: selectedTitle.title,
      duration: selectedDuration
    });
  };

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-warning/20 rounded-lg flex items-center justify-center">
              <Settings className="text-warning text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Configurar Novo Vídeo</h3>
              <p className="text-gray-400 text-sm">Defina a duração e estilo do seu vídeo viral</p>
            </div>
          </div>

          {/* Duration Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-4">Duração do Vídeo</label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {durations.map((duration) => (
                <button
                  key={duration.value}
                  onClick={() => setSelectedDuration(duration.value)}
                  className={`p-3 rounded-lg text-center transition-all ${
                    selectedDuration === duration.value
                      ? "bg-primary border border-primary text-white"
                      : "bg-surfaceLight border border-gray-600 hover:bg-primary hover:border-primary hover:text-white"
                  }`}
                >
                  <div className="font-medium">{duration.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Generated Titles */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-4">
              Títulos Gerados (Baseados nos Virais)
              {generateTitlesMutation.isPending && (
                <span className="ml-2 text-xs text-primary">Gerando...</span>
              )}
            </label>
            <div className="space-y-3">
              {titlesToShow.map((title, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedTitle(title)}
                  className={`p-4 rounded-lg cursor-pointer transition-all ${
                    selectedTitle?.title === title.title
                      ? "bg-surfaceLight border border-primary"
                      : "bg-surfaceLight border border-gray-600 hover:border-primary"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-white mb-1">{title.title}</h4>
                      <div className="flex items-center space-x-4 text-xs text-gray-400">
                        <span>📈 Score Viral: {title.viralScore}%</span>
                        <span>🎯 CTR Estimado: {title.ctrEstimate}%</span>
                        <span>⚡ Padrão: {title.pattern}</span>
                      </div>
                    </div>
                    <input
                      type="radio"
                      checked={selectedTitle?.title === title.title}
                      onChange={() => setSelectedTitle(title)}
                      className="ml-4 text-primary focus:ring-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={handleGenerateContent}
            disabled={generateContentMutation.isPending || !selectedTitle}
            className="w-full bg-warning hover:bg-yellow-600 text-black font-medium py-3"
          >
            {generateContentMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                <span>Gerando Conteúdo...</span>
              </>
            ) : (
              <>
                <Wand2 className="mr-2" size={16} />
                <span>Gerar Roteiro e Imagens</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
