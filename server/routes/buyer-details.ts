import { Request, Response } from "express";
import { prisma } from "../db";

// Get buyer details for a tender (for winning suppliers)
export const getBuyerDetails = async (req: Request, res: Response) => {
  const tenderId = parseInt(req.params.tenderId);
  
  if (isNaN(tenderId)) {
    return res.status(400).json({ error: 'Invalid tender ID' });
  }

  try {
    const tender = await prisma.tender.findUnique({
      where: {
        id: tenderId
      },
      include: {
        buyer: {
          include: {
            city: true,
            domain: true
          }
        }
      }
    });

    if (!tender) {
      return res.status(404).json({ error: 'Tender not found' });
    }

    if (!tender.buyer) {
      return res.status(404).json({ error: 'Buyer information not found' });
    }

    const buyerDetails = {
      id: tender.buyer.id,
      company_name: tender.buyer.companyName,
      phone: tender.buyer.accountPhone,
      email: tender.buyer.accountEmail,
      contact_person: tender.buyer.accountName,
      commercial_phone: tender.buyer.commercialPhoneNumber,
      commercial_registration_number: tender.buyer.commercialRegistrationNumber,
      city: tender.buyer.city?.name || null,
      domain: tender.buyer.domain?.name || null,
      industry: tender.buyer.industry,
      description: tender.buyer.description,
      created_at: tender.buyer.createdAt
    };

    return res.json(buyerDetails);
  } catch (error) {
    console.error('Error fetching buyer details:', error);
    return res.status(500).json({ error: 'Failed to fetch buyer details' });
  }
};