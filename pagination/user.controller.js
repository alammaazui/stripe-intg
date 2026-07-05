// controllers/userController.js
const { User } = require("../models");

exports.getUsers = async (req, res) => {
  try {
    // Read page & limit from query params, with sensible defaults
    // const page = parseInt(req.query.page, 10) || 1; 
    // const page = Number(req.query.page)
    const {page , limit } = req.query
    const page = Number(req.query.page)
    const limit = Number(req.query.limit)
    // const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;
    // 1 
    // findAndCountAll gives us both the rows and the total count
    const { count, rows } = await User.findAndCountAll({
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      data: rows,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error fetching users", error: error.message });
  }
};
