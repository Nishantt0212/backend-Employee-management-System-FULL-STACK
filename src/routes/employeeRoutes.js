const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { validateEmployee } = require('../middleware/validate');

// @route   GET /api/employees
// @desc    Get all employees with filters, sorting, search, pagination
router.get('/', employeeController.getEmployees);

// @route   GET /api/employees/stats
// @desc    Get summary statistics
router.get('/stats', employeeController.getStats);

// @route   GET /api/employees/:id
// @desc    Get a single employee's details
router.get('/:id', employeeController.getEmployeeById);

// @route   POST /api/employees
// @desc    Add a new employee
router.post('/', validateEmployee, employeeController.createEmployee);

// @route   PUT /api/employees/:id
// @desc    Update employee details
router.put('/:id', validateEmployee, employeeController.updateEmployee);

// @route   DELETE /api/employees/:id
// @desc    Delete an employee
router.delete('/:id', employeeController.deleteEmployee);

module.exports = router;
