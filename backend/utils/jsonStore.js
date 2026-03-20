const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/**
 * Creates a JSON file-based store for a given collection.
 * Drop-in replacement pattern — can be swapped for MongoDB later.
 *
 * Usage:
 *   const store = require('./utils/jsonStore')('books');
 *   const allBooks = await store.getAll();
 *   const book = await store.create({ title: 'My Book' });
 */
function jsonStore(collectionName) {
  const filePath = path.join(DATA_DIR, `${collectionName}.json`);

  // Initialize file if it doesn't exist
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf-8');
  }

  function readData() {
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function writeData(data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  return {
    /**
     * Get all items, optionally filtered
     */
    getAll(filter = {}) {
      let data = readData();
      const keys = Object.keys(filter);
      if (keys.length > 0) {
        data = data.filter(item =>
          keys.every(key => {
            if (typeof filter[key] === 'string') {
              return item[key]?.toString().toLowerCase().includes(filter[key].toLowerCase());
            }
            return item[key] === filter[key];
          })
        );
      }
      return data;
    },

    /**
     * Get a single item by ID
     */
    getById(id) {
      const data = readData();
      return data.find(item => item.id === id) || null;
    },

    /**
     * Create a new item (auto-generates id and timestamps)
     */
    create(item) {
      const data = readData();
      const newItem = {
        id: uuidv4(),
        ...item,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.push(newItem);
      writeData(data);
      return newItem;
    },

    /**
     * Update an item by ID (partial update)
     */
    update(id, updates) {
      const data = readData();
      const index = data.findIndex(item => item.id === id);
      if (index === -1) return null;

      data[index] = {
        ...data[index],
        ...updates,
        id: data[index].id, // prevent id overwrite
        createdAt: data[index].createdAt, // preserve original creation time
        updatedAt: new Date().toISOString()
      };
      writeData(data);
      return data[index];
    },

    /**
     * Delete an item by ID
     */
    delete(id) {
      const data = readData();
      const index = data.findIndex(item => item.id === id);
      if (index === -1) return false;

      data.splice(index, 1);
      writeData(data);
      return true;
    },

    /**
     * Find items matching a custom predicate
     */
    query(predicate) {
      const data = readData();
      return data.filter(predicate);
    },

    /**
     * Find a single item matching a custom predicate
     */
    findOne(predicate) {
      const data = readData();
      return data.find(predicate) || null;
    },

    /**
     * Count items, optionally filtered
     */
    count(filter = {}) {
      return this.getAll(filter).length;
    },

    /**
     * Clear all data in this collection
     */
    clear() {
      writeData([]);
    }
  };
}

module.exports = jsonStore;
