/**
 * Exchange Request Model Schema Reference
 * 
 * Stored in: /data/exchanges.json
 * 
 * Fields:
 *   id           - UUID (auto)
 *   requesterId  - UUID (User who wants to exchange)
 *   requesterName- String
 *   offeredBookId- UUID (Book the requester is offering)
 *   wantedBookId - UUID (Book the requester wants)
 *   status       - 'pending' | 'accepted' | 'declined' | 'completed'
 *   message      - String (optional note)
 *   createdAt    - ISO (auto)
 *   updatedAt    - ISO (auto)
 */

const jsonStore = require('../utils/jsonStore');

const exchanges = jsonStore('exchanges');

module.exports = exchanges;
