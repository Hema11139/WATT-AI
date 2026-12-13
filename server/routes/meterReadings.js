
const express = require("express");
const { z } = require("zod");
const prisma = require("../database");
const { authenticateToken } = require("./auth");

const router = express.Router();

const readingSchema = z.object({
  previousReading: z.number().finite().min(0),
  currentReading: z.number().finite().min(0),
  rate: z.number().finite().min(0)
}).refine(
  (data) => data.currentReading >= data.previousReading,
  {
    message: "Current reading cannot be lower than previous reading."
  }
);

// SAVE A METER READING
router.post("/", authenticateToken, async (req, res) => {
  try {
    const validation = readingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid meter readings and electricity rate."
      });
    }

    const { previousReading, currentReading, rate } = validation.data;

    const units = currentReading - previousReading;
    const amount = units * rate;

    const reading = await prisma.meterReading.create({
      data: {
        previousReading,
        currentReading,
        units,
        rate,
        amount,
        userId: req.user.userId
      }
    });

    return res.status(201).json({
      success: true,
      message: "Meter reading saved successfully.",
      reading
    });

  } catch (error) {
    console.error("Save meter reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save meter reading."
    });
  }
});

// GET LOGGED-IN USER'S METER READING HISTORY
router.get("/", authenticateToken, async (req, res) => {
  try {
    const readings = await prisma.meterReading.findMany({
      where: {
        userId: req.user.userId
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.json({
      success: true,
      count: readings.length,
      readings
    });

  } catch (error) {
    console.error("Fetch meter readings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve meter reading history."
    });
  }
});

module.exports = router;