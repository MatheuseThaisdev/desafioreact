import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { NumericFormat } from "react-number-format";
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import { updateFormData, setCurrentStep } from "../../../store/registration/registration.slice";
import { professionalDataValidator } from "../../../core/validators/registration.validators";
import { apiService } from "../../../core/services/api.service";
import { Profession } from "../../../core/models/registration.model";

type ProfessionalStepData = z.infer<typeof professionalDataValidator>;

export const ProfessionalStep = () => {
  const dispatch = useAppDispatch();
  const formData = useAppSelector((state) => state.registration.formData);
  
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [isLoadingProfessions, setIsLoadingProfessions] = useState(true);
  const [professionsError, setProfessionsError] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ProfessionalStepData>({
    resolver: zodResolver(professionalDataValidator),
    defaultValues: {
      profession: formData.profession,
      company: formData.company,
      salary: formData.salary,
    },
  });

  useEffect(() => {
    const fetchProfessions = async () => {
      try {
        setIsLoadingProfessions(true);
        const data = await apiService.getProfessions();
        setProfessions(data);
      } catch (error) {
        console.error("Erro ao buscar profissões", error);
        setProfessionsError(true);
        // Fallback local se o server mock falhar
        setProfessions([
          { id: 1, name: "Desenvolvedor" },
          { id: 2, name: "Designer" },
          { id: 3, name: "Gerente" },
          { id: 4, name: "Analista" },
          { id: 5, name: "Outro" }
        ]);
      } finally {
        setIsLoadingProfessions(false);
      }
    };

    fetchProfessions();
  }, []);

  const onSubmit = (data: ProfessionalStepData) => {
    dispatch(updateFormData(data));
    dispatch(setCurrentStep(4));
  };

  const handlePrev = () => {
    dispatch(setCurrentStep(2));
  };

  const inputClasses = (error: any) =>
    `mt-1 block w-full rounded-md border p-2.5 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors duration-200 outline-none ${
      error ? "border-red-300 bg-red-50" : "border-slate-300 bg-white"
    }`;

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {professionsError && (
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 rounded-r-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-amber-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-amber-700">
                  Não foi possível carregar a lista completa de profissões do servidor. 
                  Exibindo opções padrão.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Profissão
            </label>
            <div className="relative">
              <select
                {...register("profession")}
                className={inputClasses(errors.profession)}
                disabled={isLoadingProfessions}
              >
                <option value="">Selecione uma profissão</option>
                {professions.map((prof) => (
                  <option key={prof.id} value={prof.name}>
                    {prof.name}
                  </option>
                ))}
              </select>
              {isLoadingProfessions && (
                <div className="absolute right-8 top-1/2 -translate-y-1/2">
                  <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                </div>
              )}
            </div>
            {errors.profession && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.profession.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Empresa
            </label>
            <input
              type="text"
              {...register("company")}
              className={inputClasses(errors.company)}
              placeholder="Nome da empresa"
            />
            {errors.company && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.company.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Salário
            </label>
            <Controller
              name="salary"
              control={control}
              render={({ field }) => (
                <NumericFormat
                  {...field}
                  prefix="R$ "
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  fixedDecimalScale
                  allowNegative={false}
                  placeholder="R$ 0,00"
                  className={inputClasses(errors.salary)}
                  onValueChange={(values) => {
                    field.onChange(values.formattedValue);
                  }}
                />
              )}
            />
            {errors.salary && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.salary.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-between pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200"
          >
            Ver Resumo
            <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
