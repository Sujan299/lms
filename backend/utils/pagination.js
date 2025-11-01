/**
 * Generate pagination metadata
 * @param {number} page - Current page number (1-indexed)
 * @param {number} limit - Items per page
 * @param {number} total - Total number of items
 * @returns {Object} Pagination metadata
 */
const getPaginationMeta = (page, limit, total) => {
  const currentPage = parseInt(page, 10) || 1;
  const itemsPerPage = parseInt(limit, 10) || 10;
  const totalItems = parseInt(total, 10);
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const skip = (currentPage - 1) * itemsPerPage;

  return {
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    skip,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1
  };
};

/**
 * Build search query for common fields
 * @param {string} searchTerm - Search term
 * @param {Array} fields - Fields to search in
 * @returns {Object} MongoDB query object
 */
const buildSearchQuery = (searchTerm, fields = []) => {
  if (!searchTerm || !fields.length) {
    return {};
  }

  const searchRegex = { $regex: searchTerm, $options: 'i' };
  const orConditions = fields.map(field => ({
    [field]: searchRegex
  }));

  return { $or: orConditions };
};

module.exports = {
  getPaginationMeta,
  buildSearchQuery
};

