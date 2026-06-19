import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import registrationReducer from '../../../store/registration/registration.slice';
import { ProfessionalStep } from '../steps/ProfessionalStep';
import { vi } from 'vitest';
import { apiService } from '../../../core/services/api.service';

vi.mock('../../../core/services/api.service', () => ({
  apiService: {
    getProfessions: vi.fn(),
  }
}));

const renderWithRedux = (component: React.ReactElement, preloadedState?: any) => {
  const store = configureStore({
    reducer: { registration: registrationReducer },
    preloadedState,
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('ProfessionalStep', () => {
  beforeEach(() => {
    (apiService.getProfessions as any).mockResolvedValue([
      { id: 1, name: 'Engenheiro de Software' },
      { id: 2, name: 'Designer' }
    ]);
  });

  it('should load professions on mount', async () => {
    renderWithRedux(<ProfessionalStep />);
    
    await waitFor(() => {
      expect(screen.getByText('Engenheiro de Software')).toBeInTheDocument();
      expect(screen.getByText('Designer')).toBeInTheDocument();
    });
  });

  it('should validate empty fields on submit', async () => {
    renderWithRedux(<ProfessionalStep />);
    
    // Espera carregar profissoes senao da warning act()
    await waitFor(() => screen.getByText('Designer'));
    
    fireEvent.click(screen.getByText('Ver Resumo'));
    
    await waitFor(() => {
      expect(screen.getByText('Profissão é obrigatória')).toBeInTheDocument();
      expect(screen.getByText('Empresa é obrigatória')).toBeInTheDocument();
      expect(screen.getByText('Salário é obrigatório')).toBeInTheDocument();
    });
  });

  it('should dispatch Redux action and change to step 4 on valid submit', async () => {
    const { store } = renderWithRedux(<ProfessionalStep />);
    
    await waitFor(() => screen.getByText('Designer'));
    
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Engenheiro de Software' } });
    fireEvent.change(screen.getByPlaceholderText('Nome da empresa'), { target: { value: 'Tech Corp' } });
    
    const salaryInput = screen.getByPlaceholderText('R$ 0,00');
    fireEvent.change(salaryInput, { target: { value: '5000' } });
    
    fireEvent.click(screen.getByText('Ver Resumo'));
    
    await waitFor(() => {
      const state = store.getState().registration;
      expect(state.currentStep).toBe(4);
      expect(state.formData.profession).toBe('Engenheiro de Software');
      expect(state.formData.company).toBe('Tech Corp');
    });
  });
});
