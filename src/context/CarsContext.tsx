import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Car } from '../types/car';

interface CarsContextType {
  cars: Car[];
  addCar: (car: Car) => void;
  updateCar: (id: string, car: Partial<Car>) => void;
  deleteCar: (id: string) => void;
  getCar: (id: string) => Car | undefined;
  searchCars: (query: string) => Car[];
  filterCars: (filters: CarFilters) => Car[];
}

interface CarFilters {
  make?: string;
  model?: string;
  year?: number;
  partName?: string;
  color?: string;
}

const CarsContext = createContext<CarsContextType | undefined>(undefined);

const STORAGE_KEY = 'tashaleeh_cars';

export const CarsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cars, setCars] = useState<Car[]>([]);

  // تحميل البيانات من localStorage عند بدء التطبيق
  useEffect(() => {
    const storedCars = localStorage.getItem(STORAGE_KEY);
    if (storedCars) {
      try {
        setCars(JSON.parse(storedCars));
      } catch (error) {
        console.error('خطأ في تحميل البيانات:', error);
      }
    }
  }, []);

  // حفظ البيانات في localStorage عند أي تغيير
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cars));
  }, [cars]);

  const addCar = (car: Car) => {
    setCars(prev => [...prev, car]);
  };

  const updateCar = (id: string, updatedCar: Partial<Car>) => {
    setCars(prev =>
      prev.map(car => (car.id === id ? { ...car, ...updatedCar } : car))
    );
  };

  const deleteCar = (id: string) => {
    setCars(prev => prev.filter(car => car.id !== id));
  };

  const getCar = (id: string) => {
    return cars.find(car => car.id === id);
  };

  const searchCars = (query: string): Car[] => {
    const lowerQuery = query.toLowerCase();
    return cars.filter(car => {
      // البحث في معلومات السيارة الأساسية
      const basicInfo = 
        car.make.toLowerCase().includes(lowerQuery) ||
        car.model.toLowerCase().includes(lowerQuery) ||
        car.color.toLowerCase().includes(lowerQuery) ||
        car.colorAr.includes(lowerQuery);

      // البحث في القطع
      const partsMatch = [...car.workingParts, ...car.damagedParts].some(
        part =>
          part.name.toLowerCase().includes(lowerQuery) ||
          part.nameAr.includes(lowerQuery)
      );

      return basicInfo || partsMatch;
    });
  };

  const filterCars = (filters: CarFilters): Car[] => {
    return cars.filter(car => {
      // فلتر حسب الماركة
      if (filters.make && car.make.toLowerCase() !== filters.make.toLowerCase()) {
        return false;
      }

      // فلتر حسب الموديل
      if (filters.model && car.model.toLowerCase() !== filters.model.toLowerCase()) {
        return false;
      }

      // فلتر حسب السنة
      if (filters.year && car.year !== filters.year) {
        return false;
      }

      // فلتر حسب اللون
      if (filters.color && 
          !car.color.toLowerCase().includes(filters.color.toLowerCase()) &&
          !car.colorAr.includes(filters.color)) {
        return false;
      }

      // فلتر حسب اسم القطعة
      if (filters.partName) {
        const partQuery = filters.partName.toLowerCase();
        const hasPart = [...car.workingParts, ...car.damagedParts].some(
          part =>
            part.name.toLowerCase().includes(partQuery) ||
            part.nameAr.includes(partQuery)
        );
        if (!hasPart) return false;
      }

      return true;
    });
  };

  return (
    <CarsContext.Provider
      value={{
        cars,
        addCar,
        updateCar,
        deleteCar,
        getCar,
        searchCars,
        filterCars,
      }}
    >
      {children}
    </CarsContext.Provider>
  );
};

export const useCars = () => {
  const context = useContext(CarsContext);
  if (!context) {
    throw new Error('useCars must be used within CarsProvider');
  }
  return context;
};
