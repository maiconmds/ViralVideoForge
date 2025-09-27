import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileText, Wand2, Clock, Play } from "lucide-react";

interface DirectContentInputProps {
  onComplete: (data: any) => void;
}

export default function DirectContentInput({ onComplete }: DirectContentInputProps) {
  const [contentType, setContentType] = useState<"title" | "script">("title");
  const [formData, setFormData] = useState({
    title: "",
    script: "",
    duration: 30,
    topic: ""
  });
  const [generatedScript, setGeneratedScript] = useState<any>(null);
  const [showScript, setShowScript] = useState(false);
  
  const { toast } = useToast();

  const createProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/projects", data);
      return response.json();
    }
  });

  const generateContentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-direct-content", data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedScript(data);
      setShowScript(true);
      toast({
        title: "Conteúdo gerado com sucesso!",
        description: `${contentType === "title" ? "Script criado" : "Conteúdo otimizado"} com IA - Revise abaixo`,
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

  const handleGenerate = async () => {
    if (contentType === "title" && !formData.title.trim()) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, insira um título para o vídeo",
        variant: "destructive"
      });
      return;
    }

    if (contentType === "script" && !formData.script.trim()) {
      toast({
        title: "Roteiro obrigatório",
        description: "Por favor, insira o roteiro do vídeo",
        variant: "destructive"
      });
      return;
    }

    try {
      // Create project first
      const project = await createProjectMutation.mutateAsync({
        name: contentType === "title" 
          ? `Vídeo: ${formData.title}` 
          : `Script Direto ${new Date().toLocaleDateString()}`,
        directInput: true,
        contentType
      });

      // Generate content
      await generateContentMutation.mutateAsync({
        projectId: project.id,
        contentType,
        title: formData.title,
        script: formData.script,
        duration: formData.duration,
        topic: formData.topic
      });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleProceed = () => {
    if (generatedScript && createProjectMutation.data?.id) {
      onComplete({
        projectId: createProjectMutation.data.id,
        generatedContent: generatedScript,
        contentType,
        directInput: true
      });
    }
  };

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

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-6 h-6 text-primary" />
            <span>Entrada Direta de Conteúdo</span>
          </CardTitle>
          <p className="text-sm text-gray-400">
            Insira seu título ou roteiro e deixe a IA otimizar para máximo engajamento
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Content Type Selection */}
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant={contentType === "title" ? "default" : "outline"}
              onClick={() => setContentType("title")}
              className={contentType === "title" 
                ? "bg-primary text-white" 
                : "border-surfaceLight text-gray-300 hover:bg-surfaceLight"
              }
              data-testid="button-title-type"
            >
              <FileText className="w-4 h-4 mr-2" />
              Só Título
            </Button>
            <Button
              variant={contentType === "script" ? "default" : "outline"}
              onClick={() => setContentType("script")}
              className={contentType === "script" 
                ? "bg-primary text-white" 
                : "border-surfaceLight text-gray-300 hover:bg-surfaceLight"
              }
              data-testid="button-script-type"
            >
              <Play className="w-4 h-4 mr-2" />
              Roteiro Completo
            </Button>
          </div>

          {/* Content Input */}
          {contentType === "title" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título do Vídeo</Label>
                <Input
                  id="title"
                  data-testid="input-title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex: 5 Segredos que Mudaram Minha Vida Financeira"
                  className="bg-surfaceLight border-gray-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="topic">Tópico/Nicho (opcional)</Label>
                <Input
                  id="topic"
                  data-testid="input-topic"
                  value={formData.topic}
                  onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                  placeholder="Ex: finanças pessoais, produtividade, saúde"
                  className="bg-surfaceLight border-gray-600 text-white"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="script">Roteiro do Vídeo</Label>
                <Textarea
                  id="script"
                  data-testid="textarea-script"
                  value={formData.script}
                  onChange={(e) => setFormData(prev => ({ ...prev, script: e.target.value }))}
                  placeholder="Cole ou escreva seu roteiro aqui. A IA irá otimizar para engagement e adicionar elementos visuais automaticamente..."
                  rows={8}
                  className="bg-surfaceLight border-gray-600 text-white resize-none"
                />
              </div>
            </div>
          )}

          {/* Duration Selection */}
          <div className="space-y-2">
            <Label>Duração do Vídeo</Label>
            <Select 
              value={formData.duration.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}
            >
              <SelectTrigger className="bg-surfaceLight border-gray-600 text-white" data-testid="select-duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surfaceLight border-gray-600">
                {durations.map((duration) => (
                  <SelectItem key={duration.value} value={duration.value.toString()}>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      {duration.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={generateContentMutation.isPending || createProjectMutation.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-white mt-6"
            size="lg"
            data-testid="button-generate-content"
          >
            {generateContentMutation.isPending || createProjectMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                <span>Gerando Conteúdo...</span>
              </>
            ) : (
              <>
                <Wand2 className="mr-2" size={18} />
                <span>
                  {contentType === "title" ? "Gerar Roteiro" : "Otimizar Conteúdo"}
                </span>
              </>
            )}
          </Button>

          {/* Generated Script Preview */}
          {showScript && generatedScript && (
            <Card className="bg-surfaceLight border-gray-600 mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-green-400" />
                  <span>Roteiro Gerado</span>
                </CardTitle>
                <p className="text-sm text-gray-400">
                  Revise o roteiro criado pela IA e prossiga quando estiver satisfeito
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {generatedScript.scriptSegments?.map((segment: any, index: number) => (
                  <div key={index} className="bg-surface border border-surfaceLight rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-white">{segment.title}</h4>
                      <span className="text-xs text-gray-400">{segment.startTime} - {segment.endTime}</span>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{segment.content}</p>
                  </div>
                ))}
                
                <div className="flex space-x-3 pt-4 border-t border-surfaceLight">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowScript(false);
                      setGeneratedScript(null);
                    }}
                    className="border-gray-600 text-gray-300 hover:bg-surfaceLight"
                  >
                    Gerar Novamente
                  </Button>
                  <Button
                    onClick={handleProceed}
                    className="bg-primary hover:bg-primary/90 text-white flex-1"
                    data-testid="button-proceed-script"
                  >
                    <Play className="mr-2 w-4 h-4" />
                    Prosseguir com Este Roteiro
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Card */}
          <Card className="bg-primary/10 border-primary/20">
            <CardContent className="p-4">
              <p className="text-sm text-gray-300">
                <strong className="text-primary">💡 Como funciona:</strong> 
                {contentType === "title" 
                  ? " A IA criará um roteiro viral completo baseado no seu título, incluindo gancho, desenvolvimento e call-to-action."
                  : " A IA otimizará seu roteiro para máximo engajamento, adicionando elementos visuais e melhorando a estrutura narrativa."
                }
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}