import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import React, { createContext, useContext, useEffect } from "react";
import { useDispatch } from "react-redux";

// Define the shape of your context value
interface ISystemContextType {
  isSystemInitialized: boolean;
  error: Error | null;
}

// Create a default value for the context
const defaultSystemContext: ISystemContextType = {
  isSystemInitialized: false,
  error: null,
};

// Create the context
const SystemContext = createContext<ISystemContextType>(defaultSystemContext);

// Create the provider component
export function SystemProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();

  useEffect(() => {
    // Dispatch the saga action
    dispatch({
      type: ORDER_SAGA_ACTIONS.GET_CART,
      payload: {},
    });
  }, [dispatch]);

  const value = {
    isSystemInitialized: true, // Set this based on your logic
    error: null, // Set this based on your logic
  };

  return (
    <SystemContext.Provider value={value}>{children}</SystemContext.Provider>
  );
}

// Custom hook to use the SystemContext
export const useSystemContext = () => {
  const context = useContext(SystemContext);
  if (context === undefined) {
    throw new Error("useSystemContext must be used within a SystemProvider");
  }
  return context;
};
