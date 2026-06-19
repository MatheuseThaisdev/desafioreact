import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RegistrationData } from '../../core/models/registration.model';

interface RegistrationState {
  formData: RegistrationData;
  currentStep: number;
}

const initialState: RegistrationState = {
  formData: {
    fullName: '',
    birthDate: '',
    cpf: '',
    phone: '',
    cep: '',
    address: '',
    neighborhood: '',
    city: '',
    state: '',
    profession: '',
    company: '',
    salary: '',
  },
  currentStep: 1,
};

const registrationSlice = createSlice({
  name: 'registration',
  initialState,
  reducers: {
    updateFormData: (state, action: PayloadAction<Partial<RegistrationData>>) => {
      state.formData = { ...state.formData, ...action.payload };
    },
    setCurrentStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    resetForm: (state) => {
      state.formData = initialState.formData;
      state.currentStep = 1;
    }
  },
});

export const { updateFormData, setCurrentStep, resetForm } = registrationSlice.actions;

export default registrationSlice.reducer;
