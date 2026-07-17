require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const FoodDonation = require('./models/FoodDonation');
const bcrypt = require('bcrypt');

// Helper to hash passwords quickly
const hash = async (pw) => await bcrypt.hash(pw, 10);

const seedDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/zerocrumbs';
    await mongoose.connect(MONGO_URI);
    console.log('🌱 Connected to MongoDB. Purging existing database...');
    
    await User.deleteMany();
    await FoodDonation.deleteMany();

    console.log('Creating Premium Demo Users...');
    
    // Create Admin
    await User.create({
      name: 'Super Admin', email: 'admin@zerocrumbs.com',
      password: await hash('password123'), role: 'admin',
      location: { type: 'Point', coordinates: [77.5946, 12.9716] }, // Bangalore
      phone: '9999999999'
    });

    // Create Restaurants
    const r1 = await User.create({
      name: 'Fresh Foods Cafe', email: 'cafe@fresh.com',
      password: await hash('password123'), role: 'restaurant',
      location: { type: 'Point', coordinates: [77.61, 12.93] },
      phone: '9876543210'
    });
    const r2 = await User.create({
      name: 'Downtown Bakery', email: 'bakery@downtown.com',
      password: await hash('password123'), role: 'restaurant',
      location: { type: 'Point', coordinates: [77.62, 12.94] },
      phone: '9876543211'
    });
    const r3 = await User.create({
      name: 'Campus Dining Hall', email: 'dining@college.edu',
      password: await hash('password123'), role: 'restaurant',
      location: { type: 'Point', coordinates: [77.58, 12.96] },
      phone: '9876543212'
    });

    // Create NGOs
    const ngo1 = await User.create({
      name: 'Hope Foundation', email: 'contact@hope.org',
      password: await hash('password123'), role: 'ngo',
      location: { type: 'Point', coordinates: [77.65, 12.92] },
      phone: '9123456780'
    });

    // Create Volunteers
    const vol1 = await User.create({
      name: 'John Logistics', email: 'john@gmail.com',
      password: await hash('password123'), role: 'volunteer',
      location: { type: 'Point', coordinates: [77.60, 12.91] },
      phone: '9234567890'
    });

    console.log('Injecting Highly Accurate Analytics Seed Data...');
    
    const donations = [
      // Completed metrics (For Analytics)
      { foodName: '20 Assorted Sandwiches', quantity: '20 meals', providerID: r1._id, location: r1.location, expiryTime: new Date(Date.now() + 86400000), status: 'completed', createdAt: new Date(Date.now() - 6*86400000) },
      { foodName: '10kg Leftover Rice', quantity: '10 kgs', providerID: r2._id, location: r2.location, expiryTime: new Date(Date.now() + 86400000), status: 'completed', createdAt: new Date(Date.now() - 5*86400000) },
      { foodName: '15 Fresh Bagels', quantity: '15 meals', providerID: r2._id, location: r2.location, expiryTime: new Date(Date.now() + 86400000), status: 'completed', createdAt: new Date(Date.now() - 4*86400000) },
      { foodName: '50 Veg Curries', quantity: '50 meals', providerID: r3._id, location: r3.location, expiryTime: new Date(Date.now() + 86400000), status: 'completed', createdAt: new Date(Date.now() - 2*86400000) },
      { foodName: '25kg Grade A Apples', quantity: '25 kgs', providerID: r1._id, location: r1.location, expiryTime: new Date(Date.now() + 86400000), status: 'completed', createdAt: new Date(Date.now() - 1*86400000) },
      
      // Live available maps data
      { foodName: '12 Boxed Salads', quantity: '12 meals', providerID: r1._id, location: { type: 'Point', coordinates: [77.615, 12.935] }, expiryTime: new Date(Date.now() + 2*3600000), status: 'available' },
      { foodName: '40 Gourmet Pizzas', quantity: '40 meals', providerID: r3._id, location: { type: 'Point', coordinates: [77.585, 12.965] }, expiryTime: new Date(Date.now() + 4*3600000), status: 'available' },
      { foodName: '15kg Pastries', quantity: '15 kgs', providerID: r2._id, location: r2.location, expiryTime: new Date(Date.now() + 1*3600000), status: 'available' },
      
      // Reserved testing data
      { foodName: 'Fresh Soup Batches', quantity: '30 meals', providerID: r1._id, location: r1.location, expiryTime: new Date(Date.now() + 5*3600000), status: 'reserved' },
    ];

    await FoodDonation.insertMany(donations);
    
    console.log('✅ Seeding Complete! Hackathon Demo Data is ready for the judges.');
    process.exit(0);
  } catch(err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();
