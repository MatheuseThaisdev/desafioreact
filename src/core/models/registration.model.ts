export interface RegistrationData {
  // Step 1: Dados Pessoais
  fullName: string;
  birthDate: string;
  cpf: string;
  phone: string;
  
  // Step 2: Informações Residenciais
  cep: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;

  // Step 3: Informações Profissionais
  profession: string;
  company: string;
  salary: string;
}

export interface Profession {
  id: number;
  name: string;
}

export interface CepResponse {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}
