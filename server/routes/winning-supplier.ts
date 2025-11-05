import { RequestHandler } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get winning supplier information for a specific tender
export const getWinningSupplier: RequestHandler = async (req, res) => {
  try {
    const { tenderId } = req.params;

    if (!tenderId) {
      return res.status(400).json({ 
        success: false, 
        message: 'معرف المناقصة مطلوب' 
      });
    }

    // Fetch tender with winner information
    const tender = await prisma.tender.findUnique({
      where: { id: parseInt(tenderId) },
      include: {
        winner: {
          select: {
            id: true,
            companyName: true,
            accountName: true,
          }
        },
        // Get all proposals for this tender
        proposals: {
          select: {
            proposalPrice: true,
            supplierId: true,
            createdAt: true,
          }
        }
      }
    });

    if (!tender) {
      return res.status(404).json({ 
        success: false, 
        message: 'المناقصة غير موجودة' 
      });
    }

    if (!tender.winner) {
      return res.status(404).json({ 
        success: false, 
        message: 'لم يتم تحديد مورد فائز لهذه المناقصة' 
      });
    }

    // Find the winning proposal price
    let winningPrice = 0;
    let awardedDate = tender.finishedAt;

    // Check proposals for the winning price
    const winningProposal = tender.proposals.find(p => p.supplierId === tender.winnerId);
    if (winningProposal) {
      winningPrice = winningProposal.proposalPrice;
    }

    const winnerInfo = {
      supplierName: tender.winner.accountName,
      companyName: tender.winner.companyName,
      offerPrice: winningPrice,
      awardedDate: awardedDate?.toISOString(),
      tenderTitle: tender.title,
      referenceNumber: tender.referenceNumber?.toString(),
    };

    res.json(winnerInfo);
  } catch (error) {
    console.error('Error fetching winning supplier:', error);
    res.status(500).json({ 
      success: false, 
      message: 'خطأ في الخادم، يرجى المحاولة لاحقاً' 
    });
  }
};