/**
 * Review Model Schema Reference
 * 
 * Stored in: /data/reviews.json
 * 
 * Fields:
 *   id          - UUID (auto-generated)
 *   buyerId     - UUID (User.id)
 *   buyerName   - String
 *   targetId    - UUID (Book.id or Seller's User.id)
 *   targetType  - 'book' | 'seller'
 *   rating      - Number (1 to 5)
 *   reviewText  - String
 *   createdAt   - ISO timestamp (auto)
 *   updatedAt   - ISO timestamp (auto)
 */

const jsonStore = require('../utils/jsonStore');

const reviews = jsonStore('reviews');

module.exports = reviews;
