// Run with: npm run seed:hash
// Generates the bcrypt hash to paste into database/schema.sql for the admin01 seed user.
const bcrypt = require('bcryptjs');

const plainPassword = process.argv[2] || 'Panad3ria!';
bcrypt.hash(plainPassword, 10).then(hash => {
  console.log('Password:', plainPassword);
  console.log('Hash:    ', hash);
});
