import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserService } from '@/services/user.service';

// Define the initial state
interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  companyName?: string;
  birthday?: string;
  address?: {
    streetAddress: string;
    apartment?: string;
    city: string;
    zipCode: string;
  };
  deliveryTipAmount?: number;
  location?: {
    // Add new location property
    lat: number;
    long: number;
  };
}

interface SystemState {
  userId: string;
  authSession?: string; // Add authSession to store the OTP session
  accessToken?: string; // Add token fields
  idToken?: string;
  refreshToken?: string;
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
  const storedUserId = localStorage.getItem("ohana_user_id");
  if (storedUserId) {
    return storedUserId;
  }

  // Generate a new userId
  const newUserId = UserService.generateUserId();
  // Store it in localStorage for persistence
  localStorage.setItem("ohana_user_id", newUserId);
  return newUserId;
};

const initialState: SystemState = {
  userId: "", // Initialize as empty string
  authSession: undefined, // Initialize as undefined
  accessToken: undefined, // Initialize tokens as undefined
  idToken: undefined,
  refreshToken: undefined,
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
    birthday: undefined,
    address: {
      streetAddress: "",
      apartment: undefined,
      city: "",
      zipCode: "",
    },
    deliveryTipAmount: 0,
    location: undefined, // Initialize location as undefined
  }, // Initialize customerInfo
  // Initialize other system state properties
};

const systemSlice = createSlice({
  name: "system",
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<string>) => {
      state.userId = action.payload;
    },
    setUser: (state, action: PayloadAction<any>) => {
      // Only update authentication status and userId in user object
      state.user.isAuthenticated = true;
      state.user.user.userId = action.payload.userId;

      // Update customer info with the rest of the user data
      state.customerInfo = {
        firstName: action.payload.firstName,
        lastName: action.payload.lastName,
        email: action.payload.email,
        phoneNumber: action.payload.phoneNumber,
        companyName: action.payload.companyName,
        birthday: action.payload.birthday,
        address: {
          streetAddress: "", // Keep default or existing address
          apartment: undefined,
          city: "",
          zipCode: "",
        },
        deliveryTipAmount: state.customerInfo.deliveryTipAmount, // Preserve existing tip amount
        location: state.customerInfo.location, // Preserve existing location
      };
    },
    setZone: (state, action: PayloadAction<any>) => {
      state.zone = action.payload;
    },
    setCustomerInfo: (state, action: PayloadAction<CustomerInfo>) => {
      state.customerInfo = action.payload;
    },
    setAuthSession: (state, action: PayloadAction<string>) => {
      state.authSession = action.payload;
    },
    setAuthTokens: (
      state,
      action: PayloadAction<{
        accessToken: string;
        idToken: string;
        refreshToken: string;
      }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.idToken = action.payload.idToken;
      state.refreshToken = action.payload.refreshToken;
    },
    updateCustomerLocation: (
      state,
      action: PayloadAction<{ lat: number; long: number }>
    ) => {
      state.customerInfo.location = action.payload;
    },
    // other reducers
  },
});

export const {
  setUserId,
  setUser,
  setZone,
  setCustomerInfo,
  ensureUserId,
  setAuthSession,
  setAuthTokens,
  updateCustomerLocation, // Export the new action
} = systemSlice.actions;
export default systemSlice; 