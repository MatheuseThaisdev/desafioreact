import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import registrationReducer from '../../../store/registration/registration.slice';
import { PersonalStep } from '../steps/PersonalStep';
import { vi } from 'vitest';

// Mock do react-imask para funcionar com o react-testing-library mais facilmente
vi.mock('react-imask', () => ({
  IMaskInput: ({ onAccept, ...props }: any) => (
    <input
      {...props}
      onChange={(e) => {
        if (onAccept) onAccept(e.target.value);
      }}
    />
  ),
}));

const renderWithRedux = (component: React.ReactElement, preloadedState?: any) => {
  const store = configureStore({
    reducer: {
      registration: registrationReducer,
    },
    preloadedState,
  });
  return {
    ...render(<Provider store={store}>{component}</Provider>),
    store,
  };
};

describe('PersonalStep', () => {
  it('should render the form fields', () => {
    renderWithRedux(<PersonalStep />);
    
    expect(screen.getByText('Nome completo')).toBeInTheDocument();
    expect(screen.getByText('Data de Nascimento')).toBeInTheDocument();
    expect(screen.getByText('CPF')).toBeInTheDocument();
    expect(screen.getByText('Telefone')).toBeInTheDocument();
  });

  it('should show validation errors if submitted empty', async () => {
    renderWithRedux(<PersonalStep />);
    
    fireEvent.click(screen.getByText('Próximo'));
    
    await waitFor(() => {
      expect(screen.getByText(/obrigatório/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Formato/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/Telefone inv/i)).toBeInTheDocument();
    });
  });

  it('should dispatch Redux action and change step on valid submit', async () => {
    const { store } = renderWithRedux(<PersonalStep />);
    
    fireEvent.change(screen.getByPlaceholderText('João da Silva'), { target: { value: 'Maria Santos' } });
    fireEvent.change(screen.getByPlaceholderText('DD/MM/AAAA'), { target: { value: '01/01/1990' } });
    fireEvent.change(screen.getByPlaceholderText('000.000.000-00'), { target: { value: '123.456.789-09' } });
    fireEvent.change(screen.getByPlaceholderText('(00) 00000-0000'), { target: { value: '(11) 99999-9999' } });
    
    fireEvent.click(screen.getByText('Próximo'));
    
    await waitFor(() => {
      const state = store.getState().registration;
      expect(state.currentStep).toBe(2);
      expect(state.formData.fullName).toBe('Maria Santos');
      expect(state.formData.cpf).toBe('123.456.789-09');
    });
  });
});
