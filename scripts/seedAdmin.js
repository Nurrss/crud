require('dotenv').config();

const mongoose = require('mongoose');
const { User } = require('../src/models/User');

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_FULL_NAME || 'Administrator';

  if (!uri || !email || !password) {
    console.error('Нужны MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD в .env');
    process.exit(1);
  }

  await mongoose.connect(uri);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log('Пользователь с таким email уже существует.');
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await User.hashPassword(password);
  await User.create({
    fullName,
    birthDate: new Date('1990-01-01'),
    email: email.toLowerCase(),
    passwordHash,
    role: 'admin',
    isActive: true,
  });

  console.log('Администратор создан.');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
