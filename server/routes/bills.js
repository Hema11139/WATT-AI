
const express = require("express");
const { z } = require("zod");
const prisma = require("../database");
const { authenticateToken } = require("./auth");

const router = express.Router();

const billSchema = z.object({
  month: z.string().regex(
    /^\d{4}-(0[1-9]|1[0-2])$/,
    "Month must be in YYYY-MM format."
  ),
  amount: z.number().finite().positive(),
  units: z.number().finite().min(0).optional().default(0)
});

// SAVE A HOUSEHOLD ELECTRICITY BILL
router.post("/", authenticateToken, async (req, res) => {
  try {
    const validation = billSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month and bill amount."
      });
    }

    const { month, amount, units } = validation.data;
    const userId = req.user.userId;

    const existingBill = await prisma.electricityBill.findFirst({
      where: {
        month,
        userId
      }
    });

    if (existingBill) {
      return res.status(409).json({
        success: false,
        message: "A bill for this month already exists."
      });
    }

    const bill = await prisma.electricityBill.create({
      data: {
        month,
        amount,
        units,
        userId
      }
    });

    return res.status(201).json({
      success: true,
      message: "Household electricity bill saved successfully.",
      bill
    });

  } catch (error) {
    console.error("Save household bill error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save household electricity bill."
    });
  }
});

// GET LOGGED-IN USER'S BILL HISTORY
router.get("/", authenticateToken, async (req, res) => {
  try {
    const bills = await prisma.electricityBill.findMany({
      where: {
        userId: req.user.userId
      },
      orderBy: {
        month: "desc"
      }
    });

    return res.json({
      success: true,
      count: bills.length,
      bills
    });

  } catch (error) {
    console.error("Fetch household bills error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve household bills."
    });
  }
});

// DELETE A HOUSEHOLD BILL
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid bill ID."
      });
    }

    const existingBill = await prisma.electricityBill.findFirst({
      where: {
        id,
        userId: req.user.userId
      }
    });

    if (!existingBill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found."
      });
    }

    await prisma.electricityBill.delete({
      where: { id }
    });

    return res.json({
      success: true,
      message: "Household bill deleted successfully."
    });

  } catch (error) {
    console.error("Delete household bill error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete household bill."
    });
  }
});

module.exports = router;