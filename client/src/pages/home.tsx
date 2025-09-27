import { useState } from "react";
import { Link } from "wouter";
import WorkflowProgress from "@/components/workflow-progress";
import WorkflowSelection from "@/components/workflow-selection";
import DirectContentInput from "@/components/direct-content-input";
import ChannelInput from "@/components/channel-input";
import AnalysisResults from "@/components/analysis-results";
import ManualVideoInput from "@/components/manual-video-input";
import VideoConfiguration from "@/components/video-configuration";
import ContentGeneration from "@/components/content-generation";
import FinalExport from "@/components/final-export";
import { Settings, User } from "lucide-react";

export default function Home() {
  const [workflowType, setWorkflowType] = useState<"channel" | "direct" | null>(null);
  const [currentStep, setCurrentStep] = useState(0); // 0 = workflow selection
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectData, setProjectData] = useState<any>({});

  const channelSteps = [
    "Canal", "Análise", "Vídeos", "Config", "Geração", "Vídeo", "Export"
  ];

  const directSteps = [
    "Entrada", "Config", "Geração", "Vídeo", "Export"
  ];

  const steps = workflowType === "channel" ? channelSteps : directSteps;

  const handleWorkflowSelect = (workflow: "channel" | "direct") => {
    setWorkflowType(workflow);
    setCurrentStep(1);
  };

  const handleStepComplete = (step: number, data?: any) => {
    if (data) {
      setProjectData((prev: any) => ({ ...prev, ...data }));
    }
    
    // Handle step mapping for direct workflow
    if (workflowType === "direct") {
      if (step === 1) {
        // Skip to configuration step for direct workflow
        setCurrentStep(4);
      } else {
        setCurrentStep(step + 1);
      }
    } else {
      setCurrentStep(step + 1);
    }
  };

  const handleBackToSelection = () => {
    setWorkflowType(null);
    setCurrentStep(0);
    setProjectId(null);
    setProjectData({});
  };

  return (
    <div className="min-h-screen bg-dark text-white font-sans">
      {/* Header */}
      <header className="bg-surface border-b border-surfaceLight px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-white">ViraGen</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/configuracao">
              <button className="p-2 hover:bg-surfaceLight rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-gray-400" />
              </button>
            </Link>
            <button className="p-2 hover:bg-surfaceLight rounded-lg transition-colors">
              <User className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Workflow Selection */}
        {currentStep === 0 && (
          <WorkflowSelection onSelectWorkflow={handleWorkflowSelect} />
        )}

        {/* Workflow Progress - only show when workflow is selected */}
        {currentStep > 0 && workflowType && (
          <>
            <div className="flex items-center justify-between mb-6">
              <button 
                onClick={handleBackToSelection}
                className="text-sm text-gray-400 hover:text-white transition-colors"
                data-testid="button-back-to-selection"
              >
                ← Voltar para seleção
              </button>
              <div className="text-sm text-gray-400">
                Fluxo: {workflowType === "channel" ? "Análise de Canal" : "Entrada Direta"}
              </div>
            </div>
            <WorkflowProgress currentStep={currentStep} steps={steps} />
          </>
        )}

        {/* Direct Content Input - Step 1 */}
        {currentStep === 1 && workflowType === "direct" && (
          <DirectContentInput onComplete={(data) => handleStepComplete(1, data)} />
        )}

        {/* Channel Analysis - Step 1 */}
        {currentStep === 1 && workflowType === "channel" && (
          <ChannelInput 
            onComplete={(data) => {
              setProjectId(data.projectId);
              handleStepComplete(1, data);
            }} 
          />
        )}

        {currentStep === 2 && projectId && workflowType === "channel" && (
          <AnalysisResults 
            projectId={projectId}
            projectData={projectData}
            onComplete={(data) => handleStepComplete(2, data)} 
          />
        )}

        {currentStep === 3 && projectId && workflowType === "channel" && (
          <ManualVideoInput 
            projectId={projectId}
            onComplete={(data) => handleStepComplete(3, data)} 
          />
        )}

        {currentStep === 4 && projectId && (
          <VideoConfiguration 
            projectId={projectId}
            projectData={projectData}
            onComplete={(data) => handleStepComplete(4, data)} 
          />
        )}

        {currentStep === 5 && projectId && (
          <ContentGeneration 
            projectId={projectId}
            projectData={projectData}
            onComplete={(data) => handleStepComplete(5, data)} 
          />
        )}

        {currentStep === 6 && projectId && (
          <FinalExport 
            projectId={projectId}
            projectData={projectData}
            onComplete={(data) => handleStepComplete(6, data)} 
          />
        )}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-surfaceLight px-4 py-2">
        <div className="flex justify-around">
          <button className="flex flex-col items-center py-2 px-3 text-primary">
            <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span className="text-xs">Início</span>
          </button>
          <button className="flex flex-col items-center py-2 px-3 text-gray-400">
            <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span className="text-xs">Histórico</span>
          </button>
          <button className="flex flex-col items-center py-2 px-3 text-gray-400">
            <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            <span className="text-xs">Analytics</span>
          </button>
          <button className="flex flex-col items-center py-2 px-3 text-gray-400">
            <User className="w-5 h-5 mb-1" />
            <span className="text-xs">Perfil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
