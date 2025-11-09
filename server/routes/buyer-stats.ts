import { RequestHandler } from "express";
import { prisma } from "../db";

export const getBuyerStats: RequestHandler = async (req, res) => {
  const buyerId = Number(req.params.buyerId);

  try {
    // Get total proposals for buyer's tenders
    const totalProposals = await prisma.proposal.count({
      where: {
        tender: {
          buyerId: buyerId
        }
      }
    });

    // Get awarded tenders (status_id = 2 or 3 with winner)
    const awardedTenders = await prisma.tender.count({
      where: {
        buyerId: buyerId,
        OR: [
          { statusId: 2 }, // AWARDING status
          { statusId: 3, winnerId: { not: null } } // FINISHED with winner
        ]
      }
    });

    // Get active tenders (status_id = 1)
    const activeTenders = await prisma.tender.count({
      where: {
        buyerId: buyerId,
        statusId: 1
      }
    });

    // Get unique suppliers who submitted proposals to buyer's tenders
    const activeSuppliers = await prisma.proposal.findMany({
      where: {
        tender: {
          buyerId: buyerId
        }
      },
      select: {
        supplierId: true
      },
      distinct: ['supplierId']
    });

    res.json({
      totalProposals,
      awardedTenders,
      activeTenders,
      activeSuppliers: activeSuppliers.length,
    });

  } catch (error) {
    console.error("❌ Error fetching buyer stats:", error);
    res.status(500).json({ error: String(error) });
  }
};

// Get global platform statistics (for reference/comparison)
export const getGlobalStats: RequestHandler = async (req, res) => {
  try {
    const totalProposals = await prisma.proposal.count();
    const totalTenders = await prisma.tender.count();
    const totalSuppliers = await prisma.supplier.count();
    const totalBuyers = await prisma.buyer.count();
    
    const awardedTenders = await prisma.tender.count({
      where: {
        OR: [
          { statusId: 2 },
          { statusId: 3, winnerId: { not: null } }
        ]
      }
    });

    const activeTenders = await prisma.tender.count({
      where: { statusId: 1 }
    });

    res.json({
      totalProposals,
      totalTenders,
      awardedTenders,
      activeTenders,
      totalSuppliers,
      totalBuyers,
    });

  } catch (error) {
    console.error("❌ Error fetching global stats:", error);
    res.status(500).json({ error: String(error) });
  }
};