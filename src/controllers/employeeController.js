const Employee = require('../models/employee');

// Create a new employee
exports.createEmployee = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Check if email already exists
    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        errors: [{ field: 'email', message: 'An employee with this email already exists' }]
      });
    }

    const employee = new Employee(req.body);
    await employee.save();

    res.status(201).json({
      success: true,
      data: employee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to create employee',
      error: error.message
    });
  }
};

// Get all employees with search, filter, sort, pagination
exports.getEmployees = async (req, res) => {
  try {
    const { search, department, status, sortBy, sortOrder, page, limit } = req.query;

    // Build query object
    let query = {};

    // Search query (firstName, lastName, email)
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex }
      ];
    }

    // Filter by department
    if (department && department !== 'All') {
      query.department = department;
    }

    // Filter by status
    if (status && status !== 'All') {
      query.status = status;
    }

    // Sorting
    let sort = {};
    if (sortBy) {
      const order = sortOrder === 'desc' ? -1 : 1;
      // Handle special sorting keys if any, else default field sorting
      if (sortBy === 'name') {
        sort.firstName = order;
        sort.lastName = order;
      } else {
        sort[sortBy] = order;
      }
    } else {
      sort.createdAt = -1; // Default: newest first
    }

    // Pagination
    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 5;
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch matching data and total count
    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNumber);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        pages: Math.ceil(total / limitNumber)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to fetch employees',
      error: error.message
    });
  }
};

// Get employee by ID
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid Employee ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to fetch employee details',
      error: error.message
    });
  }
};

// Update employee
exports.updateEmployee = async (req, res) => {
  try {
    const { email } = req.body;
    const employeeId = req.params.id;

    // Check if employee exists
    let employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Check email uniqueness if email is changed
    if (email && email.toLowerCase() !== employee.email.toLowerCase()) {
      const emailExists = await Employee.findOne({ email });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          errors: [{ field: 'email', message: 'An employee with this email already exists' }]
        });
      }
    }

    // Perform update
    employee = await Employee.findByIdAndUpdate(
      employeeId,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid Employee ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to update employee',
      error: error.message
    });
  }
};

// Delete employee
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Employee successfully deleted'
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid Employee ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to delete employee',
      error: error.message
    });
  }
};

// Get summary statistics
exports.getStats = async (req, res) => {
  try {
    const total = await Employee.countDocuments({});
    const active = await Employee.countDocuments({ status: 'Active' });
    const inactive = await Employee.countDocuments({ status: 'Inactive' });
    
    const salaryAggregate = await Employee.aggregate([
      {
        $group: {
          _id: null,
          averageSalary: { $avg: '$salary' }
        }
      }
    ]);
    
    const averageSalary = salaryAggregate.length > 0 ? salaryAggregate[0].averageSalary : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        active,
        inactive,
        averageSalary
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: Unable to compute statistics',
      error: error.message
    });
  }
};
