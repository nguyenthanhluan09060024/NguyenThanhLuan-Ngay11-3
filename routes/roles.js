var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles');
let userModel = require('../schemas/users');

/**
 * GET /api/v1/roles
 * Get all roles (not deleted)
 */
router.get('/', async function (req, res, next) {
  try {
    let result = await roleModel.find({
      isDeleted: false
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: "Error retrieving roles",
      error: error.message
    });
  }
});

/**
 * POST /api/v1/roles
 * Create new role
 */
router.post('/', async function (req, res, next) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description || ""
    });
    await newRole.save();
    res.send(newRole);
  } catch (error) {
    res.status(400).send({
      message: "Error creating role",
      error: error.message
    });
  }
});

/**
 * GET /api/v1/roles/:id/users
 * Get all users with specific role ID
 */
router.get('/:id/users', async function (req, res, next) {
  try {
    let roleId = req.params.id;
    
    // First verify the role exists
    let role = await roleModel.findById(roleId);
    if (!role || role.isDeleted) {
      res.status(404).send({
        message: "Role not found"
      });
      return;
    }

    // Get all users with this role
    let result = await userModel.find({
      role: roleId,
      isDeleted: false
    }).populate({
      path: 'role',
      select: 'name description'
    });

    res.send({
      role: role,
      users: result,
      count: result.length
    });
  } catch (error) {
    res.status(500).send({
      message: "Error retrieving users for role",
      error: error.message
    });
  }
});

/**
 * GET /api/v1/roles/:id
 * Get role by ID
 */
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "Role not found"
      });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "Role not found"
    });
  }
});

/**
 * PUT /api/v1/roles/:id
 * Update role
 */
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );
    res.send(result);
  } catch (error) {
    res.status(404).send({
      message: "Role not found",
      error: error.message
    });
  }
});

/**
 * DELETE /api/v1/roles/:id
 * Soft delete role (set isDeleted to true)
 */
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "Role not found"
      });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send({
        message: "Role deleted successfully",
        role: result
      });
    }
  } catch (error) {
    res.status(404).send({
      message: "Role not found"
    });
  }
});

module.exports = router;
