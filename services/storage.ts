import { Unit } from '../types';

const UNIT_ID_LIST_KEY = 'kids_vocab_unit_ids';
const OLD_DATA_KEY = 'kids_vocab_units'; // For migration

export const StorageService = {
  /**
   * Loads all units from LocalStorage.
   */
  async getAllUnits(): Promise<Unit[]> {
    // 1. Check for old data format and migrate if exists
    const oldData = localStorage.getItem(OLD_DATA_KEY);
    if (oldData) {
      try {
        const parsed: Unit[] = JSON.parse(oldData);
        parsed.forEach(unit => this.saveUnit(unit));
        localStorage.removeItem(OLD_DATA_KEY);
      } catch (e) {
        console.error("Migration failed:", e);
      }
    }

    // 2. Load from new structure
    const idListStr = localStorage.getItem(UNIT_ID_LIST_KEY);
    const idList: string[] = idListStr ? JSON.parse(idListStr) : [];

    const units: Unit[] = [];
    const validIds: string[] = [];

    idList.forEach(id => {
      const unitStr = localStorage.getItem(`unit_${id}`);
      if (unitStr) {
        try {
          const unit: Unit = JSON.parse(unitStr);
          
          // Data Integrity Check: Ensure all words have IDs
          let dataChanged = false;
          unit.words = unit.words.map(w => {
            if (!w.id) {
              w.id = crypto.randomUUID();
              dataChanged = true;
            }
            return w;
          });

          // Save back if we fixed data to ensure consistency
          if (dataChanged) {
             localStorage.setItem(`unit_${id}`, JSON.stringify(unit));
          }

          units.push(unit);
          validIds.push(id);
        } catch (e) {
          console.error(`Failed to parse unit ${id}`, e);
        }
      }
    });

    // Clean up IDs that didn't have corresponding data (orphaned IDs)
    if (validIds.length !== idList.length) {
      localStorage.setItem(UNIT_ID_LIST_KEY, JSON.stringify(validIds));
    }

    // Sort by createdAt desc (newest first)
    return units.sort((a, b) => b.createdAt - a.createdAt);
  },

  /**
   * Saves or Updates a unit.
   */
  async saveUnit(unit: Unit): Promise<void> {
    try {
      // 1. Save the unit object
      localStorage.setItem(`unit_${unit.id}`, JSON.stringify(unit));

      // 2. Update the ID list if it's new
      const idListStr = localStorage.getItem(UNIT_ID_LIST_KEY);
      let idList: string[] = idListStr ? JSON.parse(idListStr) : [];

      if (!idList.includes(unit.id)) {
        // Add to front
        idList = [unit.id, ...idList];
        localStorage.setItem(UNIT_ID_LIST_KEY, JSON.stringify(idList));
      }
    } catch (e) {
      console.error("Failed to save unit", e);
      throw new Error("저장 공간이 부족하거나 오류가 발생했습니다.");
    }
  },

  /**
   * Deletes a unit by ID.
   */
  async deleteUnit(id: string): Promise<void> {
    try {
      // 1. Remove specific unit data
      localStorage.removeItem(`unit_${id}`);

      // 2. Remove from ID list
      const idListStr = localStorage.getItem(UNIT_ID_LIST_KEY);
      if (idListStr) {
        let idList: string[] = JSON.parse(idListStr);
        idList = idList.filter(existingId => existingId !== id);
        localStorage.setItem(UNIT_ID_LIST_KEY, JSON.stringify(idList));
      }
    } catch (e) {
      console.error("Failed to delete unit", e);
      throw e;
    }
  },

  /**
   * Updates an existing unit (wrapper for saveUnit for clarity).
   */
  async updateUnit(unit: Unit): Promise<void> {
    return this.saveUnit(unit);
  }
};