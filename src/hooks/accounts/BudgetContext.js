import React, { createContext, useContext, useState, useEffect } from 'react';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();
const BUDGETS_KEY = 'budgets';

const BudgetsContext = createContext();

export const BudgetsProvider = ({ children }) => {
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    const loadBudgets = () => {
      try {
        const storedBudgets = storage.getString(BUDGETS_KEY);
        if (storedBudgets) {
          setBudgets(JSON.parse(storedBudgets));
        }
      } catch (error) {
        console.error('Error loading budgets from MMKV:', error);
      }
    };
    loadBudgets();
  }, []);

  useEffect(() => {
    try {
      storage.set(BUDGETS_KEY, JSON.stringify(budgets));
    } catch (error) {
      console.error('Error saving budgets to MMKV:', error);
    }
  }, [budgets]);

  const addBudget = (budget) => {
    setBudgets([...budgets, { ...budget, id: Date.now().toString() }]);
  };

  const updateBudget = (id, updatedBudget) => {
    setBudgets(budgets.map((budget) => (budget.id === id ? { ...budget, ...updatedBudget } : budget)));
  };

  const deleteBudget = (id) => {
    setBudgets(budgets.filter((budget) => budget.id !== id));
  };

  return (
    <BudgetsContext.Provider value={{ budgets, addBudget, updateBudget, deleteBudget }}>
      {children}
    </BudgetsContext.Provider>
  );
};

export const useBudgets = () => useContext(BudgetsContext);