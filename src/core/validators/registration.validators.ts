import * as z from 'zod';

// Regex para validação de formato
const dateRegex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const phoneRegex = /^\(\d{2}\) \d{4,5}-\d{4}$/;

// Função para validar data (verificar se não é futura e se o dia é válido)
const isValidDate = (dateStr: string) => {
  if (!dateRegex.test(dateStr)) return false;
  const [day, month, year] = dateStr.split('/').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }
  return date <= today;
};

// Função para validar dígito verificador do CPF
const isValidCPF = (cpf: string) => {
  const cleanCpf = cpf.replace(/\D/g, '');
  if (cleanCpf.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleanCpf)) return false;

  let sum = 0;
  let remainder;

  for (let i = 1; i <= 9; i++) {
    sum += parseInt(cleanCpf.substring(i - 1, i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCpf.substring(9, 10))) return false;

  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(cleanCpf.substring(i - 1, i)) * (12 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCpf.substring(10, 11))) return false;

  return true;
};

// Validator para a Etapa 1
export const personalDataValidator = z.object({
  fullName: z.string().min(3, "Nome completo é obrigatório"),
  birthDate: z
    .string()
    .regex(dateRegex, "Formato deve ser DD/MM/AAAA")
    .refine(isValidDate, "Data inválida ou no futuro"),
  cpf: z
    .string()
    .regex(cpfRegex, "Formato deve ser 000.000.000-00")
    .refine(isValidCPF, "CPF inválido"),
  phone: z.string().regex(phoneRegex, "Telefone inválido"),
});

// Validator para a Etapa 2
export const residentialDataValidator = z.object({
  cep: z.string().length(9, "CEP inválido"), // 00000-000
  address: z.string().min(3, "Endereço é obrigatório"),
  neighborhood: z.string().min(2, "Bairro é obrigatório"),
  city: z.string().min(2, "Cidade é obrigatória"),
  state: z.string().length(2, "Estado (UF) deve ter 2 caracteres"),
});

// Validator para a Etapa 3
export const professionalDataValidator = z.object({
  profession: z.string().min(2, "Profissão é obrigatória"),
  company: z.string().min(2, "Empresa é obrigatória"),
  salary: z
    .string()
    .min(1, "Salário é obrigatório")
    .refine((val) => {
      const numStr = val.replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
      const num = parseFloat(numStr);
      return !isNaN(num) && num > 0;
    }, "Salário inválido"),
});
