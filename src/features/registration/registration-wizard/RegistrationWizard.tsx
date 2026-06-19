import { Check } from "lucide-react";
import { PersonalStep } from "../steps/PersonalStep";
import { ResidentialStep } from "../steps/ResidentialStep";
import { ProfessionalStep } from "../steps/ProfessionalStep";
import { SummaryComponent } from "../summary/SummaryComponent";
import { useAppSelector } from "../../../store/store";

export const RegistrationWizard = () => {
  const currentStep = useAppSelector((state) => state.registration.currentStep);

  const steps = [
    { id: 1, title: "Dados Pessoais" },
    { id: 2, title: "Residencial" },
    { id: 3, title: "Profissional" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Cadastro<span className="text-indigo-600">.</span>
          </h1>
          <p className="text-slate-500 mt-2">Complete seu perfil em 3 passos</p>
        </div>

        {/* Stepper Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-slate-200 rounded-full z-0"></div>
            
            <div 
              className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-indigo-600 rounded-full z-0 transition-all duration-500 ease-in-out"
              style={{ width: currentStep === 4 ? '100%' : `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            ></div>

            {steps.map((step) => {
              const isCompleted = currentStep > step.id || currentStep === 4;
              const isCurrent = currentStep === step.id;
              
              return (
                <div key={step.id} className="relative z-10 flex flex-col items-center">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 border-4 
                      ${isCompleted 
                        ? "bg-indigo-600 text-white border-white shadow-md" 
                        : isCurrent 
                          ? "bg-white text-indigo-600 border-indigo-600 shadow-md" 
                          : "bg-white text-slate-400 border-slate-200"}`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : step.id}
                  </div>
                  <span 
                    className={`absolute -bottom-6 text-xs font-medium whitespace-nowrap transition-colors duration-300
                      ${isCurrent || isCompleted ? "text-slate-900" : "text-slate-400"}`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content Area */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 sm:p-10 border border-slate-100">
          {currentStep === 1 && <PersonalStep />}
          {currentStep === 2 && <ResidentialStep />}
          {currentStep === 3 && <ProfessionalStep />}
          {currentStep === 4 && <SummaryComponent />}
        </div>
      </div>
    </div>
  );
};
