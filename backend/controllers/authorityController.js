const Authority = require("../models/Authority");
const { getPaginationMeta, buildSearchQuery } = require('../utils/pagination');

exports.getAllAuthorities = async (req, res) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['name', 'role']) : {};

    // Filter by role
    const roleFilter = req.query.role && req.query.role !== 'all'
      ? { role: req.query.role }
      : {};

    const query = {
      ...searchQuery,
      ...roleFilter
    };

    const authorities = await Authority.find(query, "name role email")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Authority.countDocuments(query);
    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      authorities,
      pagination
    });
  } catch (error) {
    console.error("Get authorities error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch authorities"
    });
  }
};
