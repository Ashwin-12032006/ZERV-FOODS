import React, { useEffect } from 'react';
import { useOrderActions } from './useOrderActions';

const CartComponent: React.FC = () => {
  const { 
    cart, 
    cartLoading, 
    fetchCart, 
    addToCart, 
    removeFromCart 
  } = useOrderActions();

  useEffect(() => {
    // Fetch cart when component mounts
    fetchCart();
  }, []);

  const handleAddItem = (product: any) => {
    addToCart(product);
  };

  const handleRemoveItem = (product: any) => {
    removeFromCart(product);
  };

  if (cartLoading) {
    return <div>Loading cart...</div>;
  }

  return (
    <div>
      <h2>Your Cart</h2>
      {cart?.items?.length > 0 ? (
        <div>
          {cart.items.map((item: any, index: number) => (
            <div key={index} className="cart-item">
              <h3>{item.name}</h3>
              <p>Quantity: {item.quantity}</p>
              <p>Price: ${item.customizations?.price}</p>
              <button onClick={() => handleAddItem(item)}>+</button>
              <button onClick={() => handleRemoveItem(item)}>-</button>
            </div>
          ))}
          <div className="cart-total">
            <h3>Total: ${calculateTotal(cart.items)}</h3>
          </div>
        </div>
      ) : (
        <p>Your cart is empty</p>
      )}
    </div>
  );
};

// Helper function to calculate total
const calculateTotal = (items: any[]) => {
  return items.reduce((total, item) => {
    return total + (item.customizations?.price * item.quantity);
  }, 0).toFixed(2);
};

export default CartComponent; 