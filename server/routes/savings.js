
const express = require("express");
const { z } = require("zod");
const prisma = require("../database");
const { authenticateToken } = require("./auth");

const router = express.Router();

// Validate savings information
const savingsSchema = z.object({
  unitsSaved: z.number().finite().min(0),
  monthlyGoal: z.number().finite().min(1),
  rate: z.number().finite().min(0)
});

// GET SAVINGS TRACKER
router.get("/", authenticateToken, async (req, res) => {
  try {
    const savings = await prisma.savingsTracker.upsert({
      where: { userId: req.user.userId },
      update: {},
      create: {
        userId: req.user.userId
      }
    });

    return res.json({
      success: true,
      savings
    });
  } catch (error) {
    console.error("Get savings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve savings information."
    });
  }
});

// SAVE OR UPDATE SAVINGS TRACKER
router.put("/", authenticateToken, async (req, res) => {
  try {
    const validation = savingsSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid savings values."
      });
    }

    const { unitsSaved, monthlyGoal, rate } = validation.data;

    const savings = await prisma.savingsTracker.upsert({
      where: { userId: req.user.userId },
      update: {
        unitsSaved,
        monthlyGoal,
        rate
      },
      create: {
        userId: req.user.userId,
        unitsSaved,
        monthlyGoal,
        rate
      }
    });

    return res.json({
      success: true,
      message: "Savings tracker updated successfully.",
      savings
    });
  } catch (error) {
    console.error("Save savings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save savings information."
    });
  }
});

module.exports = router;