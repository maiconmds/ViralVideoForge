import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Bot, CheckCircle, Loader, Clock, FileText, Images, Mic, Video, Play } from "lucide-react";

interface ContentGenerationProps {
  projectId: string;
  projectData: any;
  onComplete: (data: any) => void;
}

export default function ContentGeneration({ projectId, projectData, onComplete }: ContentGenerationProps) {
  const [voiceConfig, setVoiceConfig] = useState({
    voiceType: "male_young",
    speed: 1.0
  });
  const [exportOption, setExportOption] = useState("create_video");
  const [generationSteps, setGenerationSteps] = useState({
    script: "completed",
    covers: "completed", 
    images: "generating",
    audio: "pending"
  });

  const { toast } = useToast();
  const { generatedContent } = projectData;

  const generateAudioMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-audio", data);
      return response.json();
    },
    onSuccess: (data) => {
      setGenerationSteps(prev => ({ ...prev, audio: "completed" }));
      toast({
        title: "Áudio gerado com sucesso!",
        description: `Duração: ${data.duration} segundos`,
      });
      onComplete({ 
        ...projectData, 
        audioGeneration: data,
        voiceConfig,
        exportOption
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro na geração de áudio",
        description: "Não foi possível gerar o áudio",
        variant: "destructive"
      });
    }
  });

  // Simulate image generation progress
  useEffect(() => {
    const timer = setTimeout(() => {
      setGenerationSteps(prev => ({ ...prev, images: "completed" }));
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerateAudio = () => {
    generateAudioMutation.mutate({
      projectId,
      voiceConfig
    });
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="text-success text-2xl" />;
      case "generating":
        return <Loader className="text-primary text-2xl animate-spin" />;
      default:
        return <Clock className="text-gray-400 text-2xl" />;
    }
  };

  const getStepBgClass = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success/10 border-success";
      case "generating":
        return "bg-primary/10 border-primary";
      default:
        return "bg-surfaceLight border-gray-600";
    }
  };

  const scriptSegments = generatedContent?.scriptSegments || [
    {
      title: "Introdução",
      content: "Você já se perguntou por que algumas pessoas conseguem triplicar sua produtividade enquanto outras lutam para terminar suas tarefas básicas? Hoje vou revelar 15 estratégias secretas que transformaram completamente minha vida profissional...",
      startTime: "0:00",
      endTime: "0:30"
    },
    {
      title: "Estratégia #1",
      content: "A primeira estratégia vai contra tudo que você aprendeu sobre gestão de tempo. Ao invés de fazer mais, você vai fazer menos, mas de forma muito mais inteligente. Deixe eu explicar...",
      startTime: "0:30",
      endTime: "2:00"
    },
    {
      title: "Estratégia #2",
      content: "Esta técnica foi descoberta por um neurocientista de Harvard e pode aumentar sua concentração em até 340%. A maioria das pessoas ignora completamente este princípio...",
      startTime: "2:00",
      endTime: "3:30"
    }
  ];

  const getSegmentColor = (index: number) => {
    const colors = ["border-primary", "border-secondary", "border-warning"];
    return colors[index % colors.length];
  };

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-success/20 rounded-lg flex items-center justify-center">
              <Bot className="text-success text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Geração de Conteúdo</h3>
              <p className="text-gray-400 text-sm">Criando roteiro, imagens e áudio automaticamente</p>
            </div>
          </div>

          {/* Generation Progress */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className={`rounded-lg p-4 text-center ${getStepBgClass(generationSteps.script)}`}>
              {getStepIcon(generationSteps.script)}
              <div className="text-sm font-medium text-success mt-2">Roteiro</div>
              <div className="text-xs text-gray-400">Completo</div>
            </div>
            
            <div className={`rounded-lg p-4 text-center ${getStepBgClass(generationSteps.covers)}`}>
              {getStepIcon(generationSteps.covers)}
              <div className="text-sm font-medium text-success mt-2">Capas</div>
              <div className="text-xs text-gray-400">3 opções criadas</div>
            </div>
            
            <div className={`rounded-lg p-4 text-center ${getStepBgClass(generationSteps.images)}`}>
              {getStepIcon(generationSteps.images)}
              <div className="text-sm font-medium text-primary mt-2">Imagens</div>
              <div className="text-xs text-gray-400">
                {generationSteps.images === "generating" ? "Gerando... 8/12" : "12/12 completas"}
              </div>
            </div>
            
            <div className={`rounded-lg p-4 text-center ${getStepBgClass(generationSteps.audio)}`}>
              {getStepIcon(generationSteps.audio)}
              <div className={`text-sm font-medium mt-2 ${
                generationSteps.audio === "completed" ? "text-success" : "text-gray-400"
              }`}>
                Áudio
              </div>
              <div className="text-xs text-gray-400">
                {generationSteps.audio === "pending" ? "Aguardando" : "Completo"}
              </div>
            </div>
          </div>

          {/* Script Preview */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3 flex items-center">
              <FileText className="text-primary mr-2" size={20} />
              Roteiro Gerado
            </h4>
            <div className="bg-surfaceLight rounded-lg p-4 max-h-64 overflow-y-auto">
              <div className="space-y-4 text-sm">
                {scriptSegments.map((segment: any, index: number) => (
                  <div key={index} className={`border-l-4 pl-4 ${getSegmentColor(index)}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-primary">{segment.title}</span>
                      <span className="text-xs text-gray-400">{segment.startTime} - {segment.endTime}</span>
                    </div>
                    <p className="text-gray-300">{segment.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Generated Images Preview */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3 flex items-center">
              <Images className="text-success mr-2" size={20} />
              Imagens Geradas ({generationSteps.images === "completed" ? "12/12" : "8/12"})
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200" 
                  alt="Generated scene" 
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Badge className="absolute top-1 right-1 bg-black/50 text-white text-xs">0:30</Badge>
              </div>
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1587829741301-dc798b83add3?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200" 
                  alt="Generated scene" 
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Badge className="absolute top-1 right-1 bg-black/50 text-white text-xs">2:00</Badge>
              </div>
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200" 
                  alt="Generated scene" 
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Badge className="absolute top-1 right-1 bg-black/50 text-white text-xs">3:30</Badge>
              </div>
              {generationSteps.images === "generating" ? (
                <div className="relative bg-surfaceLight rounded-lg h-24 flex items-center justify-center">
                  <Loader className="text-primary text-xl animate-spin" />
                </div>
              ) : (
                <div className="relative">
                  <img 
                    src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200" 
                    alt="Generated scene" 
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <Badge className="absolute top-1 right-1 bg-black/50 text-white text-xs">5:00</Badge>
                </div>
              )}
            </div>
          </div>

          {/* Audio Generation Options */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-surfaceLight rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center">
                <Mic className="text-primary mr-2" size={20} />
                Configurações de Voz
              </h4>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-400 mb-1">Tipo de Voz</Label>
                  <Select value={voiceConfig.voiceType} onValueChange={(value) => 
                    setVoiceConfig(prev => ({ ...prev, voiceType: value }))
                  }>
                    <SelectTrigger className="w-full bg-surface border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male_young">Masculina - Jovem (Casual)</SelectItem>
                      <SelectItem value="female_adult">Feminina - Adulta (Profissional)</SelectItem>
                      <SelectItem value="male_adult">Masculina - Adulta (Autoridade)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-gray-400 mb-1">Velocidade</Label>
                  <Slider
                    value={[voiceConfig.speed]}
                    onValueChange={(value) => setVoiceConfig(prev => ({ ...prev, speed: value[0] }))}
                    min={0.5}
                    max={1.5}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Lenta</span>
                    <span>Normal</span>
                    <span>Rápida</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-surfaceLight rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center">
                <Video className="text-secondary mr-2" size={20} />
                Opções de Exportação
              </h4>
              <RadioGroup value={exportOption} onValueChange={setExportOption}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="save_images" id="save_images" />
                  <Label htmlFor="save_images" className="text-sm text-gray-300">Salvar imagens separadas</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="create_video" id="create_video" />
                  <Label htmlFor="create_video" className="text-sm text-gray-300">Criar vídeo com zoom-in</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="video_audio_separate" id="video_audio_separate" />
                  <Label htmlFor="video_audio_separate" className="text-sm text-gray-300">Vídeo + áudio separado</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <Button
            onClick={handleGenerateAudio}
            disabled={generateAudioMutation.isPending || generationSteps.images !== "completed"}
            className="w-full bg-success hover:bg-green-600 text-white font-medium py-3"
          >
            {generateAudioMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                <span>Gerando Áudio...</span>
              </>
            ) : (
              <>
                <Play className="mr-2" size={16} />
                <span>Gerar Áudio e Finalizar</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
