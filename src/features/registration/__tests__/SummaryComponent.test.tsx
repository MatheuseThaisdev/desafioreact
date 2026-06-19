import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import registrationReducer from '../../../store/registration/registration.slice';
import { SummaryComponent } from '../summary/SummaryComponent';
import { vi } from 'vitest';
import jsPDF from 'jspdf';

vi.mock('jspdf', () => {
  const mockJsPDF = vi.fn(function(this: any) {
    this.internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } };
    this.setFillColor = vi.fn();
    this.rect = vi.fn();
    this.setFont = vi.fn();
    this.setFontSize = vi.fn();
    this.setTextColor = vi.fn();
    this.text = vi.fn();
    this.setDrawColor = vi.fn();
    this.setLineWidth = vi.fn();
    this.line = vi.fn();
    this.roundedRect = vi.fn();
    this.save = vi.fn();
  });

  return {
    default: mockJsPDF
  };
});

const mockFormData = {
  fullName: 'João da Silva',
  birthDate: '01/01/1990',
  cpf: '123.456.789-09',
  phone: '(11) 99999-9999',
  cep: '01001-000',
  address: 'Praça da Sé',
  neighborhood: 'Sé',
  city: 'São Paulo',
  state: 'SP',
  profession: 'Desenvolvedor',
  company: 'Tech Corp',
  salary: '5000',
};

const renderWithRedux = (component: React.ReactElement, preloadedState?: any) => {
  const store = configureStore({
    reducer: { registration: registrationReducer },
    preloadedState,
  });
  return { ...render(<Provider store={store}>{component}</Provider>), store };
};

describe('SummaryComponent', () => {
  it('should render all form data correctly', () => {
    renderWithRedux(<SummaryComponent />, {
      registration: { currentStep: 4, formData: mockFormData }
    });
    
    expect(screen.getByText('João da Silva')).toBeInTheDocument();
    expect(screen.getByText('01/01/1990')).toBeInTheDocument();
    expect(screen.getByText('123.456.789-09')).toBeInTheDocument();
    expect(screen.getByText('Praça da Sé')).toBeInTheDocument();
    expect(screen.getByText('Desenvolvedor')).toBeInTheDocument();
    expect(screen.getByText('R$ 5.000,00')).toBeInTheDocument(); // Currency format check
  });

  it('should navigate back to step 3', () => {
    const { store } = renderWithRedux(<SummaryComponent />, {
      registration: { currentStep: 4, formData: mockFormData }
    });
    
    fireEvent.click(screen.getByText('Voltar'));
    expect(store.getState().registration.currentStep).toBe(3);
  });

  it('should export PDF on button click', async () => {
    renderWithRedux(<SummaryComponent />, {
      registration: { currentStep: 4, formData: mockFormData }
    });
    
    const exportBtn = screen.getByText('Exportar PDF');
    fireEvent.click(exportBtn);
    
    await waitFor(() => {
      expect(jsPDF).toHaveBeenCalled();
    });
  });
});
