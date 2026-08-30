const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('./models/User');
const Product = require('./models/Product');

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music and calls.',
    price: 2499,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    stock: 50
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track your steps, heart rate, and sleep. Water-resistant with long battery life.',
    price: 3999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    stock: 30
  },
  {
    name: 'Cotton Casual T-Shirt',
    description: 'Comfortable 100% cotton t-shirt available in multiple colors. Perfect for everyday wear.',
    price: 599,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    stock: 100
  },
  {
    name: 'Classic Denim Jeans',
    description: 'Stylish slim-fit denim jeans with stretch fabric for all-day comfort.',
    price: 1499,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
    stock: 75
  },
  {
    name: 'The Psychology of Money',
    description: 'Bestselling book on personal finance and wealth-building by Morgan Housel.',
    price: 399,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    stock: 40
  },
  {
    name: 'Atomic Habits',
    description: 'James Clear\'s guide to building good habits and breaking bad ones.',
    price: 449,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    stock: 35
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 elegant ceramic mugs. Microwave and dishwasher safe.',
    price: 799,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
    stock: 60
  },
  {
    name: 'LED Desk Lamp',
    description: 'Adjustable brightness LED desk lamp with USB charging port.',
    price: 1299,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
    stock: 25
  },
  {
    name: 'Yoga Mat Premium',
    description: 'Non-slip yoga mat with carrying strap. Ideal for home workouts.',
    price: 999,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    stock: 45
  },
  {
    name: 'Dumbbell Set 5kg',
    description: 'Pair of 5kg rubber-coated dumbbells for strength training.',
    price: 1899,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400',
    stock: 20
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany();
    await Product.deleteMany();

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@store.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('Admin created:', admin.email);

    // Create demo user
    const user = await User.create({
      name: 'Demo User',
      email: 'user@store.com',
      password: 'user123',
      role: 'user'
    });
    console.log('Demo user created:', user.email);

    await Product.insertMany(products);
    console.log(`${products.length} products seeded`);

    console.log('\n--- Seed Complete ---');
    console.log('Admin: admin@store.com / admin123');
    console.log('User:  user@store.com / user123');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
