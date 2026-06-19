import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IMaskInput } from "react-imask";
import { ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import { updateFormData, setCurrentStep } from "../../../store/registration/registration.slice";
import { personalDataValidator } from "../../../core/validators/registration.validators";

type PersonalStepData = z.infer<typeof personalDataValidator>;

export const PersonalStep = () => {
  const dispatch = useAppDispatch();
  const formData = useAppSelector((state) => state.registration.formData);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<PersonalStepData>({
    resolver: zodResolver(personalDataValidator),
    defaultValues: {
      fullName: formData.fullName,
      birthDate: formData.birthDate,
      cpf: formData.cpf,
      phone: formData.phone,
    },
  });

  const onSubmit = (data: PersonalStepData) => {
    dispatch(updateFormData(data));
    dispatch(setCurrentStep(2));
  };

  const inputClasses = (error: any) => 
    `mt-1 block w-full rounded-md border p-2.5 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm transition-colors duration-200 outline-none ${error ? 'border-red-300 bg-red-50' : 'border-slate-300'}`;

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome completo</label>
            <input
              type="text"
              {...register("fullName")}
              className={inputClasses(errors.fullName)}
              placeholder="João da Silva"
            />
            {errors.fullName && <p className="mt-1 text-sm text-red-600 font-medium">{errors.fullName.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Data de Nascimento</label>
              <Controller
                name="birthDate"
                control={control}
                render={({ field }) => (
                  <IMaskInput
                    {...field}
                    mask="00/00/0000"
                    placeholder="DD/MM/AAAA"
                    className={inputClasses(errors.birthDate)}
                    onAccept={(value) => field.onChange(value)}
                  />
                )}
              />
              {errors.birthDate && <p className="mt-1 text-sm text-red-600 font-medium">{errors.birthDate.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">CPF</label>
              <Controller
                name="cpf"
                control={control}
                render={({ field }) => (
                  <IMaskInput
                    {...field}
                    mask="000.000.000-00"
                    placeholder="000.000.000-00"
                    className={inputClasses(errors.cpf)}
                    onAccept={(value) => field.onChange(value)}
                  />
                )}
              />
              {errors.cpf && <p className="mt-1 text-sm text-red-600 font-medium">{errors.cpf.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <IMaskInput
                  {...field}
                  mask="(00) 00000-0000"
                  placeholder="(00) 00000-0000"
                  className={inputClasses(errors.phone)}
                  onAccept={(value) => field.onChange(value)}
                />
              )}
            />
            {errors.phone && <p className="mt-1 text-sm text-red-600 font-medium">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="flex justify-end pt-6">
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
