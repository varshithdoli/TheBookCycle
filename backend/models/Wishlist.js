/**
 * Wishlist Model Schema Reference
 * 
 * Stored in: /data/wishlists.json
 * 
 * Fields:
 *   id        - UUID (auto)
 *   userId    - UUID
 *   bookId    - UUID
 *   createdAt - ISO (auto)
 */

const jsonStore = require('../utils/jsonStore');

const wishlists = jsonStore('wishlists');

module.exports = wishlists;
