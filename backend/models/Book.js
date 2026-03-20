/**
 * Book Model Schema Reference
 * 
 * Stored in: /data/books.json
 * 
 * Fields:
 *   id            - UUID (auto-generated)
 *   title         - String, required
 *   author        - String, required
 *   category      - String, required (e.g., Fiction, Academic)
 *   condition     - String (e.g., Like New, Good, Acceptable)
 *   description   - String
 *   price         - Number, required
 *   image         - String (URL/path to cover image)
 *   file          - String (URL/path to PDF/EPUB, optional)
 *   quantity      - Number, default 1
 *   sellerId      - UUID of the seller (User.id)
 *   sellerName    - String (denormalized for faster search)
 *   isbn          - String (optional)
 *   format        - 'physical' | 'digital' | 'both'
 *   status        - 'active' | 'sold_out' | 'hidden'
 *   createdAt     - ISO timestamp (auto)
 *   updatedAt     - ISO timestamp (auto)
 */

const jsonStore = require('../utils/jsonStore');

const books = jsonStore('books');

module.exports = books;
