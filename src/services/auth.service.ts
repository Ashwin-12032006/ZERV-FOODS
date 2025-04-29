import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export type SendOTPResponse = {
  data: {
    message: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber: string;
      userType: string;
      birthday: string;
      restaurantId: string;
      isDeleted: boolean;
      userId: string;
      createdAt: string;
      updatedAt: string;
    };
    challengeName: string;
    session: string;
  };
};

export type SignInResponse = {
  data: {
    accessToken: string;
    refreshToken: string;
    idToken: string;
    message: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber: string;
      userType: string;
      birthday: string;
      restaurantId: string;
      isDeleted: boolean;
      userId: string;
      createdAt: string;
      updatedAt: string;
    };
  };
};

export type CreateUserRequest = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  userType: string;
  birthday: string;
};

export type CreateUserResponse = {
  data: {
    message: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber: string;
      userType: string;
      birthday: string;
      restaurantId: string;
      isDeleted: boolean;
      userId: string;
      createdAt: string;
      updatedAt: string;
    };
  };
};

export type UpdateUserResponse = {
  message: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    userType: string;
    birthday: string;
    restaurantId: string;
    isDeleted: boolean;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
};

export const authService = {
  sendOTP: async (email: string): Promise<SendOTPResponse> => {
    const response = await axios.post(
      `${API_BASE_URL}/ohana-user-service/auth/generate-otp`,
      {
        email,
      }
    );
    return response.data;
  },

  verifyOTP: async (params: {
    email: string;
    otp: string;
    session: string;
  }): Promise<SignInResponse> => {
    const response = await axios.post(
      `${API_BASE_URL}/ohana-user-service/auth/verify-otp`,
      params
    );
    return response.data;
  },

  createUser: async (
    userData: CreateUserRequest
  ): Promise<CreateUserResponse> => {
    const response = await axios.post(
      `${API_BASE_URL}/ohana-user-service/user/create`,
      userData
    );
    return response.data;
  },

  updateUser: async (
    userId: string,
    updates: Partial<CreateUserRequest>
  ): Promise<UpdateUserResponse> => {
    const response = await axios.put(
      `${API_BASE_URL}/ohana-user-service/user/${userId}`,
      updates
    );
    return response.data;
  },
};
