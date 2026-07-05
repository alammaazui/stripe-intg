// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { getUsers } = require("../controllers/userController");

router.get("/users", getUsers); // GET /api/users?page=1&limit=10

module.exports = router;
