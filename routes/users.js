var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users');
let roleModel = require('../schemas/roles');

/**
 * GET /api/v1/users
 * Get all users (not deleted)
 */
router.get('/', async function (req, res, next) {
  try {
    let result = await userModel.find({
      isDeleted: false
    }).populate({
      path: 'role',
      select: 'name description'
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: "Error retrieving users",
      error: error.message
    });
  }
});

/**
 * POST /api/v1/users/enable
 * Enable user by email and username
 */
router.post('/enable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    if (!email || !username) {
      res.status(400).send({
        message: "Email and username are required"
      });
      return;
    }

    let user = await userModel.findOne({
      email: email,
      username: username,
      isDeleted: false
    });

    if (!user) {
      res.status(404).send({
        message: "User not found with provided email and username"
      });
      return;
    }

    user.status = true;
    await user.save();
    let result = await user.populate({
      path: 'role',
      select: 'name description'
    });
    res.send({
      message: "User enabled successfully",
      user: result
    });
  } catch (error) {
    res.status(500).send({
      message: "Error enabling user",
      error: error.message
    });
  }
});

/**
 * POST /api/v1/users/disable
 * Disable user by email and username
 */
router.post('/disable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    if (!email || !username) {
      res.status(400).send({
        message: "Email and username are required"
      });
      return;
    }

    let user = await userModel.findOne({
      email: email,
      username: username,
      isDeleted: false
    });

    if (!user) {
      res.status(404).send({
        message: "User not found with provided email and username"
      });
      return;
    }

    user.status = false;
    await user.save();
    let result = await user.populate({
      path: 'role',
      select: 'name description'
    });
    res.send({
      message: "User disabled successfully",
      user: result
    });
  } catch (error) {
    res.status(500).send({
      message: "Error disabling user",
      error: error.message
    });
  }
});

/**
 * GET /api/v1/users/:id
 * Get user by ID
 */
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id).populate({
      path: 'role',
      select: 'name description'
    });
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "User not found"
      });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "User not found"
    });
  }
});

/**
 * POST /api/v1/users
 * Create new user
 */
router.post('/', async function (req, res, next) {
  try {
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName || "",
      avatarUrl: req.body.avatarUrl || "https://i.sstatic.net/l60Hf.png",
      status: req.body.status || false,
      role: req.body.role,
      loginCount: req.body.loginCount || 0
    });
    await newUser.save();
    let result = await newUser.populate({
      path: 'role',
      select: 'name description'
    });
    res.send(result);
  } catch (error) {
    res.status(400).send({
      message: "Error creating user",
      error: error.message
    });
  }
});

/**
 * PUT /api/v1/users/:id
 * Update user
 */
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    ).populate({
      path: 'role',
      select: 'name description'
    });
    res.send(result);
  } catch (error) {
    res.status(404).send({
      message: "User not found",
      error: error.message
    });
  }
});

/**
 * DELETE /api/v1/users/:id
 * Soft delete user (set isDeleted to true)
 */
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "User not found"
      });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send({
        message: "User deleted successfully",
        user: result
      });
    }
  } catch (error) {
    res.status(404).send({
      message: "User not found"
    });
  }
});

module.exports = router;
