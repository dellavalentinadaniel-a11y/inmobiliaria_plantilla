import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Property } from '../types';

interface CompareContextType {
  comparedProperties: Property[];
  addPropertyToCompare: (property: Property) => void;
  removePropertyFromCompare: (propertyId: string) => void;
  clearCompared: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [comparedProperties, setComparedProperties] = useState<Property[]>([]);

  const addPropertyToCompare = (property: Property) => {
    setComparedProperties(prev => {
      if (prev.length >= 3) {
        alert('Puedes comparar un máximo de 3 propiedades a la vez.');
        return prev;
      }
      if (prev.find(p => p.id === property.id)) return prev;
      return [...prev, property];
    });
  };

  const removePropertyFromCompare = (propertyId: string) => {
    setComparedProperties(prev => prev.filter(p => p.id !== propertyId));
  };

  const clearCompared = () => setComparedProperties([]);

  return (
    <CompareContext.Provider value={{ comparedProperties, addPropertyToCompare, removePropertyFromCompare, clearCompared }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};
