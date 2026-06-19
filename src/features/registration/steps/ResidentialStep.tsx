import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IMaskInput } from "react-imask";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import { updateFormData, setCurrentStep } from "../../../store/registration/registration.slice";
import { residentialDataValidator } from "../../../core/validators/registration.validators";
import { apiService } from "../../../core/services/api.service";

type ResidentialStepData = z.infer<typeof residentialDataValidator>;

export const ResidentialStep = () => {
  const dispatch = useAppDispatch();
  const formData = useAppSelector((state) => state.registration.formData);
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ResidentialStepData>({
    resolver: zodResolver(residentialDataValidator),
    defaultValues: {
      cep: formData.cep,
      address: formData.address,
      neighborhood: formData.neighborhood,
      city: formData.city,
      state: formData.state,
    },
  });

  const onSubmit = (data: ResidentialStepData) => {
    dispatch(updateFormData(data));
    dispatch(setCurrentStep(3));
  };

  const handlePrev = () => {
    dispatch(setCurrentStep(1));
  };

  const fetchCep = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) return;

    try {
      setIsFetchingCep(true);
      clearErrors("cep");

      // Requisição POST via interceptor
      const data = await apiService.lookupCep(cleanCep);

      if (data.erro) {
        setError("cep", { type: "manual", message: "CEP não encontrado" });
        return;
      }

      setValue("address", data.logradouro || "", { shouldValidate: true });
      setValue("neighborhood", data.bairro || "", { shouldValidate: true });
      setValue("city", data.localidade || "", { shouldValidate: true });
      setValue("state", data.uf || "", { shouldValidate: true });
    } catch (err) {
      setError("cep", { type: "manual", message: "Erro ao buscar CEP" });
    } finally {
      setIsFetchingCep(false);
    }
  };

  const inputClasses = (error: any) =>
    `mt-1 block w-full rounded-md border p-2.5 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors duration-200 outline-none ${
      error ? "border-red-300 bg-red-50" : "border-slate-300"
    }`;

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Endereço
            </label>
            <input
              type="text"
              {...register("address")}
              className={inputClasses(errors.address)}
              placeholder="Rua, Avenida, etc."
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.address.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Bairro
            </label>
            <input
              type="text"
              {...register("neighborhood")}
              className={inputClasses(errors.neighborhood)}
              placeholder="Centro"
            />
            {errors.neighborhood && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.neighborhood.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              CEP
            </label>
            <div className="relative">
              <Controller
                name="cep"
                control={control}
                render={({ field }) => (
                  <IMaskInput
                    {...field}
                    mask="00000-000"
                    placeholder="00000-000"
                    className={inputClasses(errors.cep)}
                    onAccept={(value) => {
                      field.onChange(value);
                      if (value.replace(/\D/g, "").length === 8) {
                        fetchCep(value);
                      }
                    }}
                  />
                )}
              />
              {isFetchingCep && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                </div>
              )}
            </div>
            {errors.cep && (
              <p className="mt-1 text-sm text-red-600 font-medium">
                {errors.cep.message}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-400">
              Digite o CEP para preenchimento automático do endereço
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cidade
              </label>
              <input
                type="text"
                {...register("city")}
                className={inputClasses(errors.city)}
                placeholder="São Paulo"
              />
              {errors.city && (
                <p className="mt-1 text-sm text-red-600 font-medium">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Estado (UF)
              </label>
              <input
                type="text"
                maxLength={2}
                {...register("state")}
                className={`${inputClasses(errors.state)} uppercase`}
                placeholder="SP"
              />
              {errors.state && (
                <p className="mt-1 text-sm text-red-600 font-medium">
                  {errors.state.message}
                </p>
              )}
            </div>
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
            Próximo
            <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
