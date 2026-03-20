/**
 * User Model Schema Reference
 * 
 * Stored in: /data/users.json
 * 
 * Fields:
 *   id            - UUID (auto-generated)
 *   name          - String, required
 *   email         - String, required, unique
 *   phone         - String, required
 *   password      - String, hashed with bcrypt
 *   role          - 'buyer' | 'seller' | 'admin'
 *   address       - String (required for sellers)
 *   paymentDetails - String (optional, for sellers)
 *   avatar        - String (file path or URL)
 *   wishlist      - Array of book IDs
 *   savedBooks    - Array of book IDs
 *   isApproved    - Boolean (seller approval by admin)
 *   createdAt     - ISO timestamp (auto)
 *   updatedAt     - ISO timestamp (auto)
 */

const jsonStore = require('../utils/jsonStore');

const users = jsonStore('users');

module.exports = users;
