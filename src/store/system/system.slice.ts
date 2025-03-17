import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserService } from '@/services/user.service';

// Define the initial state
interface SystemState {
  user: {
    user: {
      userId: string;
      // other user properties
    };
    isAuthenticated: boolean;
  };
  zone: any;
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
  user: {
    user: {
      userId: UserService.generateUserId(),
      // Initialize other user properties
    },
    isAuthenticated: false,
  },
  zone: null,
  // Initialize other system state properties
};

const systemSlice = createSlice({
  name: 'system',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.user.user = action.payload;
      state.user.isAuthenticated = true;
    },
    setZone: (state, action: PayloadAction<any>) => {
      state.zone = action.payload;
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

export const { setUser, setZone, ensureUserId } = systemSlice.actions;
export default systemSlice; 