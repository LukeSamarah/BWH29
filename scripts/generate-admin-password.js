// Generate bcrypt hash for admin password
const bcrypt = require('bcryptjs');

const password = 'admin123';
const saltRounds = 10;

bcrypt.hash(password, saltRounds, function(err, hash) {
  if (err) {
    console.error('Error generating hash:', err);
    return;
  }
  
  console.log('Password: admin123');
  console.log('Bcrypt Hash:');
  console.log(hash);
  console.log('');
  console.log('Run this SQL in Supabase:');
  console.log(`UPDATE admin_users SET password_hash = '${hash}' WHERE username = 'admin';`);
});
