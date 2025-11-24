import { useState, useEffect, useCallback } from 'react';
import { Unit, Word } from '../types';
import { StorageService } from '../services/storage';

export const useVocab = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  // Load initial data
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await StorageService.getAllUnits();
      setUnits(data);
    } catch (error) {
      console.error("Failed to load units:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addUnit = async (title: string, words: Word[]) => {
    const newUnit: Unit = {
      id: crypto.randomUUID(),
      title,
      words,
      createdAt: Date.now(),
    };
    await StorageService.saveUnit(newUnit);
    await refresh(); // Reload to ensure strict sync with DB
  };

  const deleteUnit = async (id: string) => {
    await StorageService.deleteUnit(id);
    setUnits(prev => prev.filter(u => u.id !== id));
  };

  const updateUnit = async (updatedUnit: Unit) => {
    // Optimistic update for UI responsiveness
    setUnits(prev => prev.map(u => u.id === updatedUnit.id ? updatedUnit : u));
    // Commit to DB
    await StorageService.updateUnit(updatedUnit);
  };

  return {
    units,
    loading,
    addUnit,
    deleteUnit,
    updateUnit,
    refresh
  };
};