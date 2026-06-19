import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import registrationReducer from '../../../store/registration/registration.slice';
import { ResidentialStep } from '../steps/ResidentialStep';
import { vi } from 'vitest';
import { apiService } from '../../../core/services/api.service';

vi.mock('../../../core/services/api.service', () => ({
  apiService: {
    lookupCep: vi.fn(),
  }
}));

vi.mock('react-imask', () => ({
  IMaskInput: ({ onAccept, ...props }: any) => (
    <input
      {...props}
      onChange={(e) => {
        if (onAccept) onAccept(e.target.value);
        if (props.onChange) props.onChange(e);
      }}
    />
  ),
}));

const renderWithRedux = (component: React.ReactElement, preloadedState?: any) => {
  const store = configureStore({
    reducer: { registration: registrationReducer },
    preloadedState,
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('ResidentialStep', () => {
  it('should fetch CEP automatically when 8 digits are typed', async () => {
    (apiService.lookupCep as any).mockResolvedValueOnce({
      cep: '01001-000',
      logradouro: 'Praça da Sé',
      bairro: 'Sé',
      localidade: 'São Paulo',
      uf: 'SP'
    });

    renderWithRedux(<ResidentialStep />);
    
    const cepInput = screen.getByPlaceholderText('00000-000');
    fireEvent.change(cepInput, { target: { value: '01001000' } });

    await waitFor(() => {
      expect(apiService.lookupCep).toHaveBeenCalledWith('01001000');
    });

    await waitFor(() => {
      expect((screen.getByPlaceholderText('Rua, Avenida, etc.') as HTMLInputElement).value).toBe('Praça da Sé');
      expect((screen.getByPlaceholderText('Centro') as HTMLInputElement).value).toBe('Sé');
      expect((screen.getByPlaceholderText('São Paulo') as HTMLInputElement).value).toBe('São Paulo');
      expect((screen.getByPlaceholderText('SP') as HTMLInputElement).value).toBe('SP');
    });
  });

  it('should navigate back to step 1', () => {
    const { store } = renderWithRedux(<ResidentialStep />, {
      registration: { currentStep: 2, formData: {} }
    });
    
    fireEvent.click(screen.getByText('Voltar'));
    expect(store.getState().registration.currentStep).toBe(1);
  });
});
