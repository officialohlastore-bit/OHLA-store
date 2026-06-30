import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface CartSessionContextType {
  sessionId: string;
}

const CartSessionContext = createContext<CartSessionContextType | undefined>(undefined);

export function CartSessionProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    let stored = localStorage.getItem("cart_session_id");
    if (!stored) {
      stored = crypto.randomUUID();
      localStorage.setItem("cart_session_id", stored);
    }
    setSessionId(stored);
  }, []);

  if (!sessionId) {
    return null; // or a minimal loading state if preferred, but UUID generation is sync
  }

  return (
    <CartSessionContext.Provider value={{ sessionId }}>
      {children}
    </CartSessionContext.Provider>
  );
}

export function useCartSession() {
  const context = useContext(CartSessionContext);
  if (context === undefined) {
    throw new Error("useCartSession must be used within a CartSessionProvider");
  }
  return context;
}
