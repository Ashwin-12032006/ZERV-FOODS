import { useDispatch, useSelector } from 'react-redux';
import { orderActions, RootState } from '@/store/store';

export const useOrderActions = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state: RootState) => state?.order?.cart);

  return {
    // Add any necessary methods here
  };
}; 