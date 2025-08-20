import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Download, Smartphone, Youtube, Archive, Images, FileAudio, RotateCcw, Play } from "lucide-react";

interface FinalExportProps {
  projectId: string;
  projectData: any;
  onComplete: (data: any) => void;
}

export default function FinalExport({ projectId, projectData, onComplete }: FinalExportProps) {
  const [showYouTubeSetup, setShowYouTubeSetup] = useState(false);
  const [youTubeData, setYouTubeData] = useState({
    title: projectData.selectedTitle || "15 Estratégias Secretas que Triplicaram Minha Produtividade",
    category: "education",
    description: "Descrição gerada automaticamente com base no conteúdo..."
  });

  const { toast } = useToast();

  const handleDownloadVideo = () => {
    toast({
      title: "Download iniciado",
      description: "O vídeo será baixado em alguns instantes",
    });
    
    // Simulate download
    setTimeout(() => {
      toast({
        title: "Download concluído",
        description: "Vídeo salvo com sucesso!",
      });
      onComplete({ action: "download", success: true });
    }, 2000);
  };

  const handleConnectYouTube = () => {
    setShowYouTubeSetup(!showYouTubeSetup);
  };

  const handlePublishYouTube = () => {
    toast({
      title: "Publicação iniciada",
      description: "Seu vídeo está sendo enviado para o YouTube",
    });
    
    // Simulate upload
    setTimeout(() => {
      toast({
        title: "Vídeo publicado!",
        description: "Seu vídeo foi publicado com sucesso no YouTube",
      });
      onComplete({ action: "youtube", success: true });
    }, 3000);
  };

  const handleAdditionalOption = (option: string) => {
    const messages = {
      assets: "Assets baixados com sucesso!",
      images: "Imagens baixadas separadamente!",
      audio: "Arquivo de áudio baixado!",
      remake: "Iniciando nova geração..."
    };

    toast({
      title: "Ação executada",
      description: messages[option as keyof typeof messages],
    });
  };

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-success/20 rounded-lg flex items-center justify-center">
              <Download className="text-success text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Vídeo Pronto para Export</h3>
              <p className="text-gray-400 text-sm">Escolha como deseja salvar ou publicar seu conteúdo</p>
            </div>
          </div>

          {/* Video Preview */}
          <div className="mb-6">
            <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative">
              <img 
                src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=450" 
                alt="Video preview" 
                className="w-full h-full object-cover rounded-lg"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <button className="w-16 h-16 bg-primary rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Play className="text-white text-xl ml-1" />
                </button>
              </div>
              <div className="absolute bottom-4 left-4 bg-black/70 px-2 py-1 rounded text-white text-sm">
                {projectData.selectedDuration || 20}:00 min
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Device Save */}
            <div className="bg-surfaceLight rounded-lg p-6 text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="text-primary text-2xl" />
              </div>
              <h4 className="font-semibold mb-2">Salvar no Dispositivo</h4>
              <p className="text-gray-400 text-sm mb-4">Baixe o vídeo completo em MP4 HD</p>
              <Button
                onClick={handleDownloadVideo}
                className="w-full bg-primary hover:bg-blue-700 text-white font-medium py-2 px-4"
              >
                <Download className="mr-2" size={16} />
                Baixar Vídeo
              </Button>
              <div className="mt-3 text-xs text-gray-400">
                <div>Tamanho: ~850 MB</div>
                <div>Resolução: 1920x1080</div>
              </div>
            </div>

            {/* YouTube Upload */}
            <div className="bg-surfaceLight rounded-lg p-6 text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Youtube className="text-red-500 text-2xl" />
              </div>
              <h4 className="font-semibold mb-2">Publicar no YouTube</h4>
              <p className="text-gray-400 text-sm mb-4">Upload direto para seu canal</p>
              <Button
                onClick={handleConnectYouTube}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4"
              >
                <Youtube className="mr-2" size={16} />
                Conectar Canal
              </Button>
              <div className="mt-3 text-xs text-gray-400">
                <div>Título e descrição inclusos</div>
                <div>Tags otimizadas</div>
              </div>
            </div>
          </div>

          {/* YouTube Channel Setup */}
          {showYouTubeSetup && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
              <h4 className="font-semibold mb-3 flex items-center text-red-400">
                <Youtube className="mr-2" size={20} />
                Configuração do Canal
              </h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Título do Vídeo</label>
                  <Input
                    value={youTubeData.title}
                    onChange={(e) => setYouTubeData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-surface border-gray-600 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                  <Select value={youTubeData.category} onValueChange={(value) => 
                    setYouTubeData(prev => ({ ...prev, category: value }))
                  }>
                    <SelectTrigger className="w-full bg-surface border-gray-600 text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="education">Educação</SelectItem>
                      <SelectItem value="lifestyle">Estilo de Vida</SelectItem>
                      <SelectItem value="entertainment">Entretenimento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <Textarea
                  rows={3}
                  value={youTubeData.description}
                  onChange={(e) => setYouTubeData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-surface border-gray-600 text-white text-sm"
                  placeholder="Descrição gerada automaticamente com base no conteúdo..."
                />
              </div>
              <div className="flex justify-end mt-4">
                <Button
                  onClick={handlePublishYouTube}
                  className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6"
                >
                  Publicar Agora
                </Button>
              </div>
            </div>
          )}

          {/* Additional Options */}
          <div className="border-t border-surfaceLight pt-6">
            <h4 className="font-semibold mb-4">Opções Adicionais</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => handleAdditionalOption("assets")}
                className="p-3 bg-surfaceLight hover:bg-gray-600 rounded-lg text-center transition-colors"
              >
                <Archive className="text-gray-400 mb-2 mx-auto" size={20} />
                <span className="text-sm block">Baixar Assets</span>
              </button>
              <button
                onClick={() => handleAdditionalOption("images")}
                className="p-3 bg-surfaceLight hover:bg-gray-600 rounded-lg text-center transition-colors"
              >
                <Images className="text-gray-400 mb-2 mx-auto" size={20} />
                <span className="text-sm block">Imagens Só</span>
              </button>
              <button
                onClick={() => handleAdditionalOption("audio")}
                className="p-3 bg-surfaceLight hover:bg-gray-600 rounded-lg text-center transition-colors"
              >
                <FileAudio className="text-gray-400 mb-2 mx-auto" size={20} />
                <span className="text-sm block">Áudio Só</span>
              </button>
              <button
                onClick={() => handleAdditionalOption("remake")}
                className="p-3 bg-surfaceLight hover:bg-gray-600 rounded-lg text-center transition-colors"
              >
                <RotateCcw className="text-gray-400 mb-2 mx-auto" size={20} />
                <span className="text-sm block">Refazer</span>
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
