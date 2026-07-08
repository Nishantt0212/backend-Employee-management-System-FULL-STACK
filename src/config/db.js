const mongoose = require('mongoose');
const Employee = require('../models/employee');

const seedData = async () => {
  try {
    const count = await Employee.countDocuments({});
    if (count === 0) {
      console.log('No employee records found. Seeding initial database records...');
      const dummyEmployees = [
        {
          firstName: 'Alice',
          lastName: 'Smith',
          email: 'alice.smith@company.com',
          phone: '+1 555-0199',
          department: 'Engineering',
          position: 'Lead Software Architect',
          salary: 135000,
          dateOfJoining: '2023-03-15T00:00:00.000Z',
          status: 'Active'
        },
        {
          firstName: 'Bob',
          lastName: 'Johnson',
          email: 'bob.johnson@company.com',
          phone: '+1 555-0142',
          department: 'Marketing',
          position: 'Senior Marketing Specialist',
          salary: 82000,
          dateOfJoining: '2024-01-10T00:00:00.000Z',
          status: 'Active'
        },
        {
          firstName: 'Charlie',
          lastName: 'Brown',
          email: 'charlie.brown@company.com',
          phone: '+1 555-0158',
          department: 'HR',
          position: 'HR Administrator',
          salary: 65000,
          dateOfJoining: '2022-06-01T00:00:00.000Z',
          status: 'Active'
        },
        {
          firstName: 'Diana',
          lastName: 'Prince',
          email: 'diana.prince@company.com',
          phone: '+1 555-0177',
          department: 'Sales',
          position: 'Enterprise Sales Manager',
          salary: 98000,
          dateOfJoining: '2023-11-20T00:00:00.000Z',
          status: 'Active'
        },
        {
          firstName: 'Evan',
          lastName: 'Wright',
          email: 'evan.wright@company.com',
          phone: '+1 555-0123',
          department: 'Finance',
          position: 'Senior Financial Analyst',
          salary: 92000,
          dateOfJoining: '2021-08-15T00:00:00.000Z',
          status: 'Inactive'
        },
        {
          firstName: 'Fiona',
          lastName: 'Gallagher',
          email: 'fiona.g@company.com',
          phone: '+1 555-0133',
          department: 'Design',
          position: 'UI/UX Designer',
          salary: 78000,
          dateOfJoining: '2025-02-01T00:00:00.000Z',
          status: 'Active'
        }
      ];
      await Employee.insertMany(dummyEmployees);
      console.log('Successfully seeded initial employee records.');
    }
  } catch (err) {
    console.error(`Failed to seed dummy data: ${err.message}`);
  }
};

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ems';
  
  try {
    console.log('Attempting connection to MongoDB...');
    // set serverSelectionTimeoutMS to 2 seconds for faster failover
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.useMockDatabase = false;
    
    // Auto seed records
    await seedData();
  } catch (error) {
    console.warn('\n======================================================');
    console.warn(`WARNING: Failed to connect to MongoDB: ${error.message}`);
    console.warn('FALLING BACK: Booting server with local JSON-file mock database!');
    console.warn('======================================================\n');
    
    global.useMockDatabase = true;
  }
};

module.exports = connectDB;
