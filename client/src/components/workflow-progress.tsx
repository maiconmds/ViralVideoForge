interface WorkflowProgressProps {
  currentStep: number;
  steps: string[];
}

export default function WorkflowProgress({ currentStep, steps }: WorkflowProgressProps) {
  const progress = ((currentStep / steps.length) * 100).toFixed(0);

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Criar Vídeo Viral</h2>
        <span className="text-sm text-gray-400">Etapa {currentStep} de {steps.length}</span>
      </div>
      
      {/* Progress Bar */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 bg-surfaceLight rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <span className="text-xs text-gray-400 whitespace-nowrap">{progress}%</span>
      </div>
      
      {/* Steps */}
      <div className="flex justify-between mt-4 text-xs">
        {steps.map((step, index) => (
          <span 
            key={step}
            className={`transition-colors ${
              index < currentStep 
                ? "text-primary font-medium" 
                : index === currentStep - 1
                ? "text-primary font-medium"
                : "text-gray-500"
            }`}
          >
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}
