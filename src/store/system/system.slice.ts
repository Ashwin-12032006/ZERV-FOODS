import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserService } from '@/services/user.service';

// Define the initial state
interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  companyName?: string;
  address: {
    streetAddress: string;
    apartment?: string;
    city: string;
    zipCode: string;
  };
  deliveryTipAmount?: number;
}

interface SystemState {
  userId: string;
  user: {
    user: {
      userId: string;
      // other user properties
    };
    isAuthenticated: boolean;
  };
  zone: any;
  customerInfo: CustomerInfo; // Add customerInfo to the state
  // other system state properties
}

// Get userId from localStorage or generate a new one
const getUserId = (): string => {
  const storedUserId = localStorage.getItem('ohana_user_id');
  if (storedUserId) {
    return storedUserId;
  }
  
  // Generate a new userId
  const newUserId = UserService.generateUserId();
  // Store it in localStorage for persistence
  localStorage.setItem('ohana_user_id', newUserId);
  return newUserId;
};

const initialState: SystemState = {
  userId: '', // Initialize as empty string
  user: {
    user: {
      userId: UserService.generateUserId(),
      // Initialize other user properties
    },
    isAuthenticated: false,
  },
  zone: null,
  customerInfo: {
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    companyName: undefined,
    address: {
      streetAddress: "",
      apartment: undefined,
      city: "",
      zipCode: "",
    },
    deliveryTipAmount: 0,
  }, // Initialize customerInfo
  // Initialize other system state properties
};

const systemSlice = createSlice({
  name: 'system',
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<string>) => {
      state.userId = action.payload;
    },
    setUser: (state, action: PayloadAction<any>) => {
      state.user.user = action.payload;
      state.user.isAuthenticated = true;
    },
    setZone: (state, action: PayloadAction<any>) => {
      state.zone = action.payload;
    },
    setCustomerInfo: (state, action: PayloadAction<CustomerInfo>) => {
      state.customerInfo = action.payload; // Update customerInfo
    },
    // Add a specific action to ensure userId exists
    // ensureUserId: (state) => {
    //   if (!state.user.user.userId) {
    //     state.user.user.userId = getUserId();
    //   }
    // },
    // other reducers
  },
});

export const { setUserId, setUser, setZone, setCustomerInfo, ensureUserId } = systemSlice.actions;
export default systemSlice.reducer; 