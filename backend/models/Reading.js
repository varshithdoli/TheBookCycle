/**
 * Reading Progress & Bookmarks Model
 * 
 * Stored in: /data/reading.json
 * 
 * Fields:
 *   id          - UUID (auto)
 *   userId      - UUID (User.id)
 *   bookId      - UUID (Book.id)
 *   currentPage - Number (last page user was on)
 *   totalPages  - Number (total pages in PDF)
 *   bookmarks   - Array of { page: Number, label: String, createdAt: ISO }
 *   lastReadAt  - ISO timestamp
 *   createdAt   - ISO (auto)
 *   updatedAt   - ISO (auto)
 */

const jsonStore = require('../utils/jsonStore');

const reading = jsonStore('reading');

module.exports = reading;
