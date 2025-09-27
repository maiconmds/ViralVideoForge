import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Youtube, FileText, TrendingUp, Zap, ArrowRight } from "lucide-react";

interface WorkflowSelectionProps {
  onSelectWorkflow: (workflow: "channel" | "direct") => void;
}

export default function WorkflowSelection({ onSelectWorkflow }: WorkflowSelectionProps) {
  return (
    <div className="mt-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3">Escolha seu Método de Criação</h2>
        <p className="text-gray-400 text-lg">
          Selecione como você gostaria de criar seu vídeo viral
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Channel Analysis Option */}
        <Card className="bg-surface border-surfaceLight hover:border-primary/50 transition-all cursor-pointer group" 
              onClick={() => onSelectWorkflow("channel")}>
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/30 transition-colors">
              <Youtube className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-xl">Analisar Canal</CardTitle>
            <p className="text-sm text-gray-400">
              Analise um canal do YouTube e gere conteúdo baseado nos vídeos mais virais
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-300">
                <TrendingUp className="w-4 h-4 mr-2 text-primary" />
                <span>Análise de padrões virais</span>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <Zap className="w-4 h-4 mr-2 text-primary" />
                <span>Identificação de tendências</span>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <FileText className="w-4 h-4 mr-2 text-primary" />
                <span>Geração baseada em dados</span>
              </div>
            </div>
            
            <Button 
              className="w-full mt-6 bg-primary hover:bg-primary/90 text-white group-hover:bg-primary/80"
              data-testid="button-channel-workflow"
            >
              <span>Iniciar Análise</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* Direct Content Input Option */}
        <Card className="bg-surface border-surfaceLight hover:border-primary/50 transition-all cursor-pointer group"
              onClick={() => onSelectWorkflow("direct")}>
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary/30 transition-colors">
              <FileText className="w-8 h-8 text-secondary" />
            </div>
            <CardTitle className="text-xl">Entrada Direta</CardTitle>
            <p className="text-sm text-gray-400">
              Insira um roteiro ou título diretamente e gere conteúdo instantaneamente
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-300">
                <Zap className="w-4 h-4 mr-2 text-secondary" />
                <span>Criação rápida</span>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <FileText className="w-4 h-4 mr-2 text-secondary" />
                <span>Controle total do conteúdo</span>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <TrendingUp className="w-4 h-4 mr-2 text-secondary" />
                <span>Otimização por IA</span>
              </div>
            </div>
            
            <Button 
              className="w-full mt-6 bg-secondary hover:bg-secondary/90 text-white group-hover:bg-secondary/80"
              data-testid="button-direct-workflow"
            >
              <span>Entrada Direta</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Help Text */}
      <div className="text-center mt-8">
        <p className="text-sm text-gray-500">
          💡 Dica: Use "Analisar Canal" para basearse em sucessos comprovados, ou "Entrada Direta" para criar rapidamente
        </p>
      </div>
    </div>
  );
}