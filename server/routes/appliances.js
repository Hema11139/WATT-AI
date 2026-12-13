
const express = require("express");
const prisma = require("../database");
const { authenticateToken } = require("./auth");

const router = express.Router();

// Get all appliances for the logged-in user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const appliances = await prisma.appliance.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" }
    });

    res.json({ success: true, appliances });
  } catch (error) {
    console.error("Fetch appliances error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch appliances."
    });
  }
});

// Add a new appliance
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, category, wattage, hoursPerDay, quantity } = req.body;

    if (
      typeof name !== "string" || !name.trim() ||
      typeof category !== "string" || !category.trim() ||
      !Number.isFinite(Number(wattage)) ||
      !Number.isFinite(Number(hoursPerDay)) ||
      !Number.isInteger(Number(quantity ?? 1)) ||
      Number(wattage) <= 0 ||
      Number(hoursPerDay) < 0 ||
      Number(hoursPerDay) > 24 ||
      Number(quantity ?? 1) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid appliance details."
      });
    }

    const appliance = await prisma.appliance.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        wattage: Number(wattage),
        hoursPerDay: Number(hoursPerDay),
        quantity: Number(quantity ?? 1),
        userId: req.user.userId
      }
    });

    res.status(201).json({
      success: true,
      message: "Appliance added successfully.",
      appliance
    });
  } catch (error) {
    console.error("Add appliance error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to add appliance."
    });
  }
});

// Update an appliance
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, category, wattage, hoursPerDay, quantity } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid appliance ID."
      });
    }

    const existing = await prisma.appliance.findFirst({
      where: { id, userId: req.user.userId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Appliance not found."
      });
    }

    if (
      typeof name !== "string" || !name.trim() ||
      typeof category !== "string" || !category.trim() ||
      !Number.isFinite(Number(wattage)) ||
      !Number.isFinite(Number(hoursPerDay)) ||
      !Number.isInteger(Number(quantity)) ||
      Number(wattage) <= 0 ||
      Number(hoursPerDay) < 0 ||
      Number(hoursPerDay) > 24 ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid appliance details."
      });
    }

    const appliance = await prisma.appliance.update({
      where: { id },
      data: {
        name: name.trim(),
        category: category.trim(),
        wattage: Number(wattage),
        hoursPerDay: Number(hoursPerDay),
        quantity: Number(quantity)
      }
    });

    res.json({
      success: true,
      message: "Appliance updated successfully.",
      appliance
    });
  } catch (error) {
    console.error("Update appliance error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update appliance."
    });
  }
});

// Delete an appliance
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid appliance ID."
      });
    }

    const existing = await prisma.appliance.findFirst({
      where: { id, userId: req.user.userId }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Appliance not found."
      });
    }

    await prisma.appliance.delete({ where: { id } });

    res.json({
      success: true,
      message: "Appliance deleted successfully."
    });
  } catch (error) {
    console.error("Delete appliance error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete appliance."
    });
  }
});

module.exports = router;
