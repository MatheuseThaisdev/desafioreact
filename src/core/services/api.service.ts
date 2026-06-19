import axios from 'axios';
import { CepResponse, Profession } from '../models/registration.model';

const API_URL = 'http://localhost:3000';

export const apiService = {
  getProfessions: async (): Promise<Profession[]> => {
    const response = await axios.get<Profession[]>(`${API_URL}/professions`);
    return response.data;
  },

  lookupCep: async (cep: string): Promise<CepResponse> => {
    const cleanCep = cep.replace(/\D/g, '');
    
    // Tenta buscar na API real do ViaCEP (Opção Plus do desafio)
    try {
      const response = await axios.get<CepResponse>(`https://viacep.com.br/ws/${cleanCep}/json/`);
      if (!response.data.erro) {
        return response.data;
      }
    } catch (error) {
      console.warn('Falha ao buscar no ViaCEP, tentando mock local...', error);
    }

    // Fallback para o json-server se a API externa falhar ou se quiser usar os dados mockados
    const response = await axios.get<CepResponse[]>(`${API_URL}/ceps?cep=${cleanCep}`);
    if (response.data.length > 0) {
      return response.data[0];
    }
    throw new Error('CEP não encontrado');
  }
};
