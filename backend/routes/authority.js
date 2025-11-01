// backend/routes/authority.js
const express = require("express");
const router = express.Router();
const { getAllAuthorities } = require("../controllers/authorityController");

router.get("/all", getAllAuthorities);

module.exports = router;