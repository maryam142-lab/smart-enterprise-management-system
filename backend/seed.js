const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding');

    // Seed Departments
    const departments = ['IT', 'HR', 'Sales', 'Marketing', 'Engineering', 'Finance', 'Operations'];
    for (const deptName of departments) {
      const exists = await Department.findOne({ name: deptName });
      if (!exists) {
        await new Department({ name: deptName, description: `${deptName} Department` }).save();
        console.log(`Department created: ${deptName}`);
      }
    }

    const adminExists = await User.findOne({ email: 'admin@sems.com' });
    if (adminExists) {
      console.log('Admin user already exists');
    } else {
      const admin = new User({
        name: 'System Admin',
        email: 'admin@sems.com',
        password: 'adminpassword123',
        role: 'admin',
        designation: 'Administrator'
      });
      await admin.save();
      console.log('Admin user created: admin@sems.com / adminpassword123');
    }

    console.log('Seeding completed');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
