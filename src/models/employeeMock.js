const fs = require('fs');
const path = require('path');

const MOCK_FILE_PATH = path.join(__dirname, '..', 'config', 'mock_employees.json');

// Helper to read database file
const readMockFile = () => {
  try {
    if (!fs.existsSync(MOCK_FILE_PATH)) {
      // Seed initial dummy data if file doesn't exist
      const initialSeed = [
        {
          _id: 'mock_1',
          firstName: 'Alice',
          lastName: 'Smith',
          email: 'alice.smith@company.com',
          phone: '+1 555-0199',
          department: 'Engineering',
          position: 'Lead Software Architect',
          salary: 135000,
          dateOfJoining: '2023-03-15T00:00:00.000Z',
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: 'mock_2',
          firstName: 'Bob',
          lastName: 'Johnson',
          email: 'bob.johnson@company.com',
          phone: '+1 555-0142',
          department: 'Marketing',
          position: 'Senior Marketing Specialist',
          salary: 82000,
          dateOfJoining: '2024-01-10T00:00:00.000Z',
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: 'mock_3',
          firstName: 'Charlie',
          lastName: 'Brown',
          email: 'charlie.brown@company.com',
          phone: '+1 555-0158',
          department: 'HR',
          position: 'HR Administrator',
          salary: 65000,
          dateOfJoining: '2022-06-01T00:00:00.000Z',
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: 'mock_4',
          firstName: 'Diana',
          lastName: 'Prince',
          email: 'diana.prince@company.com',
          phone: '+1 555-0177',
          department: 'Sales',
          position: 'Enterprise Sales Manager',
          salary: 98000,
          dateOfJoining: '2023-11-20T00:00:00.000Z',
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: 'mock_5',
          firstName: 'Evan',
          lastName: 'Wright',
          email: 'evan.wright@company.com',
          phone: '+1 555-0123',
          department: 'Finance',
          position: 'Senior Financial Analyst',
          salary: 92000,
          dateOfJoining: '2021-08-15T00:00:00.000Z',
          status: 'Inactive',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: 'mock_6',
          firstName: 'Fiona',
          lastName: 'Gallagher',
          email: 'fiona.g@company.com',
          phone: '+1 555-0133',
          department: 'Design',
          position: 'UI/UX Designer',
          salary: 78000,
          dateOfJoining: '2025-02-01T00:00:00.000Z',
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      fs.writeFileSync(MOCK_FILE_PATH, JSON.stringify(initialSeed, null, 2));
      return initialSeed;
    }
    const data = fs.readFileSync(MOCK_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading mock database file:', error.message);
    return [];
  }
};

// Helper to write database file
const writeMockFile = (data) => {
  try {
    fs.writeFileSync(MOCK_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing to mock database file:', error.message);
  }
};

// Filtering function helper
const filterEmployees = (list, query) => {
  return list.filter(item => {
    // Filter department
    if (query.department && item.department !== query.department) return false;
    
    // Filter status
    if (query.status && item.status !== query.status) return false;
    
    // Search query (firstName, lastName, email)
    if (query.$or) {
      const searchMatch = query.$or.some(cond => {
        const field = Object.keys(cond)[0];
        const regex = cond[field];
        if (item[field] && typeof item[field] === 'string') {
          return regex.test(item[field]);
        }
        return false;
      });
      if (!searchMatch) return false;
    }
    
    return true;
  });
};

class MockQuery {
  constructor(list, query) {
    this.list = filterEmployees(list, query);
    this.sortOptions = null;
    this.skipCount = 0;
    this.limitCount = null;
  }

  sort(options) {
    this.sortOptions = options;
    return this;
  }

  skip(count) {
    this.skipCount = count;
    return this;
  }

  limit(count) {
    this.limitCount = count;
    return this;
  }

  // Executing the query chain
  then(resolve) {
    let result = [...this.list];

    // Apply Sorting
    if (this.sortOptions) {
      const key = Object.keys(this.sortOptions)[0];
      const direction = this.sortOptions[key]; // 1 or -1
      
      result.sort((a, b) => {
        let valA = a[key];
        let valB = b[key];
        
        if (key === 'salary') {
          valA = parseFloat(valA);
          valB = parseFloat(valB);
        } else if (key === 'dateOfJoining' || key === 'createdAt') {
          valA = new Date(valA);
          valB = new Date(valB);
        } else {
          valA = String(valA).toLowerCase();
          valB = String(valB).toLowerCase();
        }

        if (valA < valB) return direction === 1 ? -1 : 1;
        if (valA > valB) return direction === 1 ? 1 : -1;
        return 0;
      });
    }

    // Apply Skip
    if (this.skipCount > 0) {
      result = result.slice(this.skipCount);
    }

    // Apply Limit
    if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }

    resolve(result);
  }
}

class MockEmployeeInstance {
  constructor(data) {
    Object.assign(this, data);
  }

  async save() {
    const list = readMockFile();
    this._id = this._id || 'mock_' + Date.now();
    this.createdAt = this.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    
    const existingIndex = list.findIndex(item => item.email.toLowerCase() === this.email.toLowerCase());
    if (existingIndex !== -1 && list[existingIndex]._id !== this._id) {
      throw new Error('Email already exists');
    }

    list.push(this);
    writeMockFile(list);
    return this;
  }
}

const MockEmployeeModel = {
  // Query operations
  find(query = {}) {
    const list = readMockFile();
    return new MockQuery(list, query);
  },

  async countDocuments(query = {}) {
    const list = readMockFile();
    return filterEmployees(list, query).length;
  },

  async findOne(query = {}) {
    const list = readMockFile();
    const key = Object.keys(query)[0];
    const value = query[key];
    const found = list.find(item => {
      if (typeof value === 'string') {
        return item[key]?.toLowerCase() === value.toLowerCase();
      }
      return item[key] === value;
    });
    return found ? new MockEmployeeInstance(found) : null;
  },

  async findById(id) {
    const list = readMockFile();
    const found = list.find(item => item._id === id);
    return found ? new MockEmployeeInstance(found) : null;
  },

  async findByIdAndUpdate(id, update, options = {}) {
    const list = readMockFile();
    const index = list.findIndex(item => item._id === id);
    if (index === -1) return null;

    const updatedData = {
      ...list[index],
      ...(update.$set || update),
      updatedAt: new Date().toISOString()
    };

    list[index] = updatedData;
    writeMockFile(list);
    return new MockEmployeeInstance(updatedData);
  },

  async findByIdAndDelete(id) {
    const list = readMockFile();
    const index = list.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    const removed = list.splice(index, 1)[0];
    writeMockFile(list);
    return new MockEmployeeInstance(removed);
  },

  async insertMany(array) {
    const list = readMockFile();
    const added = array.map((item, idx) => ({
      _id: item._id || `mock_seeded_${Date.now()}_${idx}`,
      ...item,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString()
    }));
    list.push(...added);
    writeMockFile(list);
    return added;
  },

  // Aggregation for Stats (salary average)
  async aggregate(pipeline) {
    const list = readMockFile();
    if (list.length === 0) return [];
    
    const sum = list.reduce((acc, item) => acc + parseFloat(item.salary || 0), 0);
    const avg = sum / list.length;
    
    return [{ _id: null, averageSalary: avg }];
  }
};

module.exports = function(data) {
  return new MockEmployeeInstance(data);
};
Object.assign(module.exports, MockEmployeeModel);
