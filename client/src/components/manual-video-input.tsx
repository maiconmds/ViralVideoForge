import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Video, Plus, Trash2, Search, Brain, TrendingUp } from "lucide-react";

interface ManualVideoInputProps {
  projectId: string;
  onComplete: (data: any) => void;
}

export default function ManualVideoInput({ projectId, onComplete }: ManualVideoInputProps) {
  const [videoUrls, setVideoUrls] = useState(["", ""]);
  const [analysisOptions, setAnalysisOptions] = useState({
    detectTone: true,
    analyzeStructure: true,
    identifyCopy: true,
    retentionRate: true,
    viewPeaks: true,
    topComments: false
  });
  
  const { toast } = useToast();

  const analyzeVideosMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/analyze-videos", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Vídeos analisados com sucesso!",
        description: `Analisados ${data.videoAnalyses.length} vídeos virais`,
      });
      onComplete({ videoAnalyses: data.videoAnalyses });
    },
    onError: (error: any) => {
      toast({
        title: "Erro na análise",
        description: "Não foi possível analisar os vídeos. Verifique os URLs.",
        variant: "destructive"
      });
    }
  });

  const handleAddVideoInput = () => {
    if (videoUrls.length < 5) {
      setVideoUrls([...videoUrls, ""]);
    }
  };

  const handleRemoveVideoInput = (index: number) => {
    if (videoUrls.length > 2) {
      setVideoUrls(videoUrls.filter((_, i) => i !== index));
    }
  };

  const handleVideoUrlChange = (index: number, value: string) => {
    const newUrls = [...videoUrls];
    newUrls[index] = value;
    setVideoUrls(newUrls);
  };

  const handleAnalyzeVideos = () => {
    const validUrls = videoUrls.filter(url => url.trim());
    
    if (validUrls.length < 2) {
      toast({
        title: "URLs insuficientes",
        description: "Por favor, adicione pelo menos 2 URLs de vídeos virais",
        variant: "destructive"
      });
      return;
    }

    analyzeVideosMutation.mutate({
      videoUrls: validUrls,
      projectId,
      analysisOptions
    });
  };

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center">
              <Video className="text-secondary text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Adicionar Vídeos Virais de Referência</h3>
              <p className="text-gray-400 text-sm">Adicione de 2 a 5 links de vídeos virais para análise avançada</p>
            </div>
          </div>

          {/* Video Links Input */}
          <div className="space-y-4 mb-6">
            {videoUrls.map((url, index) => (
              <div key={index} className="video-input-group">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Vídeo Viral #{index + 1}
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => handleVideoUrlChange(index, e.target.value)}
                    className="flex-1 bg-surfaceLight border-gray-600 text-white placeholder-gray-500"
                  />
                  {index < 2 ? (
                    <Button
                      onClick={handleAddVideoInput}
                      disabled={videoUrls.length >= 5}
                      className="px-4 py-3 bg-secondary/20 text-secondary hover:bg-secondary/30"
                    >
                      <Plus size={16} />
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleRemoveVideoInput(index)}
                      className="px-4 py-3 bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    >
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add More Videos Button */}
          {videoUrls.length < 5 && (
            <Button
              onClick={handleAddVideoInput}
              className="mb-6 px-4 py-2 bg-surfaceLight border border-gray-600 text-gray-300 hover:bg-gray-600"
            >
              <Plus className="mr-2" size={16} />
              <span>Adicionar Mais Vídeos (máx. 5)</span>
            </Button>
          )}

          {/* Analysis Options */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-surfaceLight rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center">
                <Brain className="text-primary mr-2" size={20} />
                Análise com Gemini AI
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="detectTone"
                    checked={analysisOptions.detectTone}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, detectTone: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="detectTone" className="text-gray-300">Detectar tom de voz</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="analyzeStructure"
                    checked={analysisOptions.analyzeStructure}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, analyzeStructure: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="analyzeStructure" className="text-gray-300">Analisar estrutura do roteiro</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="identifyCopy"
                    checked={analysisOptions.identifyCopy}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, identifyCopy: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="identifyCopy" className="text-gray-300">Identificar copy persuasiva</label>
                </div>
              </div>
            </div>
            
            <div className="bg-surfaceLight rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center">
                <TrendingUp className="text-success mr-2" size={20} />
                Métricas de Engajamento
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="retentionRate"
                    checked={analysisOptions.retentionRate}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, retentionRate: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="retentionRate" className="text-gray-300">Taxa de retenção</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="viewPeaks"
                    checked={analysisOptions.viewPeaks}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, viewPeaks: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="viewPeaks" className="text-gray-300">Picos de visualização</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="topComments"
                    checked={analysisOptions.topComments}
                    onCheckedChange={(checked) => 
                      setAnalysisOptions(prev => ({ ...prev, topComments: !!checked }))
                    }
                    className="border-gray-600 bg-surfaceLight"
                  />
                  <label htmlFor="topComments" className="text-gray-300">Comentários top</label>
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={handleAnalyzeVideos}
            disabled={analyzeVideosMutation.isPending}
            className="w-full bg-secondary hover:bg-orange-600 text-white font-medium py-3"
          >
            {analyzeVideosMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                <span>Analisando Vídeos...</span>
              </>
            ) : (
              <>
                <Search className="mr-2" size={16} />
                <span>Analisar Vídeos Virais</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
