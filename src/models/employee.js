const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: ['Engineering', 'HR', 'Marketing', 'Sales', 'Finance', 'Operations', 'Design'],
        message: '{VALUE} is not a valid department',
      },
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary must be a positive number'],
    },
    dateOfJoining: {
      type: Date,
      required: [true, 'Date of joining is required'],
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Active', 'Inactive'],
        message: '{VALUE} is not a valid status',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

const RealEmployee = mongoose.model('Employee', employeeSchema);

// Lazy-loaded mock model to avoid circular require issues if any
let MockEmployee = null;

const EmployeeProxy = new Proxy(RealEmployee, {
  get(target, prop) {
    if (global.useMockDatabase) {
      if (!MockEmployee) {
        MockEmployee = require('./employeeMock');
      }
      return MockEmployee[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    if (global.useMockDatabase) {
      if (!MockEmployee) {
        MockEmployee = require('./employeeMock');
      }
      return new MockEmployee(...args);
    }
    return new RealEmployee(...args);
  }
});

module.exports = EmployeeProxy;
