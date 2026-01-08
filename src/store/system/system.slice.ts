import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserService } from "@/services/user.service";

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
  location?: any;
}

export interface IUser {
  userId: string;
}

interface SystemState {
  userId: string;
  authSession?: string;
  accessToken?: string;
  idToken?: string;
  refreshToken?: string;
  user: {
    user: {
      userId: string;
    };
    isAuthenticated: boolean;
  };
  zone: any;
  customerInfo: CustomerInfo;
  appliedCouponCode?: string | null;
}

// Get userId from localStorage or generate a new one
const getUserId = (): string => {
  const storedUserId = localStorage.getItem("zerv_user_id");
  if (storedUserId) {
    return storedUserId;
  }

  const newUserId = UserService.generateUserId();
  localStorage.setItem("zerv_user_id", newUserId);
  return newUserId;
};

const initialState: SystemState = {
  userId: "",
  authSession: undefined,
  accessToken: undefined,
  idToken: undefined,
  refreshToken: undefined,
  user: {
    user: {
      userId: UserService.generateUserId(),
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
    location: undefined,
  },
  appliedCouponCode: null,
};

const systemSlice = createSlice({
  name: "system",
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<string>) => {
      state.userId = action.payload;
    },
    setUser: (state, action: PayloadAction<any>) => {
      state.user.isAuthenticated = true;
      state.user.user.userId = action.payload.userId;

      state.customerInfo = {
        firstName: action.payload.firstName,
        lastName: action.payload.lastName,
        email: action.payload.email,
        phoneNumber: action.payload.phoneNumber,
        companyName: action.payload.companyName,
        birthday: action.payload.birthday,
        address: {
          streetAddress: "",
          apartment: undefined,
          city: "",
          zipCode: "",
        },
        deliveryTipAmount: state.customerInfo.deliveryTipAmount,
        location: state.customerInfo.location,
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
    updateCustomerInfo: (
      state,
      action: PayloadAction<Partial<CustomerInfo>>
    ) => {
      state.customerInfo = { ...state.customerInfo, ...action.payload };
    },
    logout: () => initialState,
    systemConfiguration: (state, incoming) => {
      return (state = { ...state, ...incoming.payload });
    },
    updateDeliveryTipAmount: (state, action: PayloadAction<number>) => {
      state.customerInfo.deliveryTipAmount = action.payload;
    },
    setAppliedCoupon: (
      state,
      action: PayloadAction<{ couponCode: string }>
    ) => {
      state.appliedCouponCode = action.payload.couponCode;
    },
    clearAppliedCoupon: (state) => {
      state.appliedCouponCode = null;
    },
    ensureUserId: (state) => {
      if (!state.user.user.userId) {
        state.user.user.userId = UserService.generateUserId();
      }
    },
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
  updateCustomerLocation,
  logout,
  updateCustomerInfo,
  systemConfiguration,
  updateDeliveryTipAmount,
  setAppliedCoupon,
  clearAppliedCoupon,
} = systemSlice.actions;
export default systemSlice;
