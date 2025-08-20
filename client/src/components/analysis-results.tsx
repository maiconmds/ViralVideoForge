import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, ThumbsUp, Calendar, ArrowRight, Heading, Mic, Clock } from "lucide-react";

interface AnalysisResultsProps {
  projectId: string;
  projectData: any;
  onComplete: (data: any) => void;
}

export default function AnalysisResults({ projectId, projectData, onComplete }: AnalysisResultsProps) {
  const { channelAnalysis } = projectData;
  const { viralVideos = [], channelPatterns = {} } = channelAnalysis || {};

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Hoje";
    if (diffInDays === 1) return "1 dia";
    if (diffInDays < 7) return `${diffInDays} dias`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} sem`;
    return `${Math.floor(diffInDays / 30)} mês`;
  };

  const getViralScoreColor = (score: number) => {
    if (score >= 90) return "bg-success/20 text-success";
    if (score >= 80) return "bg-warning/20 text-warning";
    return "bg-primary/20 text-primary";
  };

  return (
    <div className="mt-8">
      <Card className="bg-surface border-surfaceLight">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Vídeos Mais Virais Encontrados</h3>
            <Badge className="bg-success/20 text-success">
              {viralVideos.length} vídeos analisados
            </Badge>
          </div>

          {/* Viral Videos Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {viralVideos.slice(0, 6).map((video: any, index: number) => (
              <div key={video.id || index} className="bg-surfaceLight rounded-lg p-4 hover:bg-gray-600 transition-colors">
                <img 
                  src={video.thumbnail || "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225"} 
                  alt="Video thumbnail" 
                  className="w-full h-32 object-cover rounded-lg mb-3"
                />
                <h4 className="font-medium text-sm mb-2 line-clamp-2">{video.title}</h4>
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                  <span className="flex items-center">
                    <Eye className="mr-1" size={12} />
                    {formatViews(video.viewCount)} views
                  </span>
                  <span className="flex items-center">
                    <ThumbsUp className="mr-1" size={12} />
                    {formatViews(video.likeCount)}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="mr-1" size={12} />
                    {formatTimeAgo(video.publishedAt)}
                  </span>
                </div>
                <div className="mt-2">
                  <Badge className={getViralScoreColor(video.viralScore || 85)}>
                    Viral Score: {video.viralScore || 85}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Analysis Summary */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Padrões de Título</span>
                <Heading className="text-primary" size={16} />
              </div>
              <div className="text-2xl font-bold text-primary mb-1">
                {channelPatterns.avgViralScore || 85}%
              </div>
              <div className="text-xs text-gray-400">
                {channelPatterns.titlePatterns?.[0] || "Usam números e listas"}
              </div>
            </div>
            
            <div className="bg-success/10 border border-success/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Tom de Voz</span>
                <Mic className="text-success" size={16} />
              </div>
              <div className="text-2xl font-bold text-success mb-1">
                {channelPatterns.commonTone || "Casual"}
              </div>
              <div className="text-xs text-gray-400">Conversacional e próximo</div>
            </div>
            
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Duração Média</span>
                <Clock className="text-warning" size={16} />
              </div>
              <div className="text-2xl font-bold text-warning mb-1">
                {channelPatterns.avgDuration || "8-12min"}
              </div>
              <div className="text-xs text-gray-400">Ideal para engajamento</div>
            </div>
          </div>

          <Button 
            onClick={() => onComplete({ channelAnalysis })}
            className="w-full bg-primary hover:bg-blue-700 text-white font-medium py-3"
          >
            <span>Próxima Etapa: Adicionar Vídeos Virais</span>
            <ArrowRight className="ml-2" size={16} />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
