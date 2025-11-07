import { RequestHandler } from "express";
import { prisma } from "../db";

export const listInquiriesForTender: RequestHandler = async (req, res) => {
  const tenderId = Number(req.params.id);

  try {
    const inquiries = await prisma.inquiry.findMany({
      where: { tenderId },
      orderBy: { createdAt: "desc" },
      include: {
        supplier: {
          select: {
            id: true,
            accountName: true,
            companyName: true,
            accountEmail: true,
            accountPhone: true,
            commercialRegistrationNumber: true,
            city: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    // Fetch answers separately for each inquiry
    const inquiriesWithAnswers = await Promise.all(
      inquiries.map(async (inquiry) => {
        const answer = await prisma.inquiryAnswer.findFirst({
          where: { inquiryId: inquiry.id },
          include: { buyer: true },
        });
        return { inquiry, answer };
      })
    );

    const safe = inquiriesWithAnswers.map(({ inquiry, answer }) => {
      return {
        id: inquiry.id,
        tender_id: inquiry.tenderId,
        question_text: inquiry.questionText,
        created_at: inquiry.createdAt?.toISOString?.() ?? inquiry.createdAt,
        answer_text: answer?.answerText ?? null,
        answer_at: answer?.createdAt?.toISOString?.() ?? answer?.createdAt ?? null,
        buyer_name: answer?.buyer?.accountName ?? null,
        supplier: inquiry.supplier ? {
          id: inquiry.supplier.id,
          account_name: inquiry.supplier.accountName,
          company_name: inquiry.supplier.companyName,
          account_email: inquiry.supplier.accountEmail,
          account_phone: inquiry.supplier.accountPhone,
          commercial_registration_number: inquiry.supplier.commercialRegistrationNumber,
          city: inquiry.supplier.city?.name ?? null,
        } : null,
      };
    });

    res.json(safe);
  } catch (error) {
    console.error("❌ Error fetching inquiries:", error);
    res.status(500).json({ error: String(error) });
  }
};

export const createInquiry: RequestHandler = async (req, res) => {
  const tenderId = Number(req.params.id);
  const { supplier_id, question_text } = req.body as {
    supplier_id: number;
    question_text: string;
  };

  if (!supplier_id || !question_text) {
    return res.status(400).json({ error: "Missing supplier_id or question_text" });
  }

  try {
    const inquiry = await prisma.inquiry.create({
      data: {
        tenderId,
        supplierId: supplier_id,
        questionText: question_text,
      },
    });

    res.json({
      id: inquiry.id,
      tender_id: inquiry.tenderId,
      supplier_id,
      question_text,
    });
  } catch (error) {
    console.error("❌ Error creating inquiry:", error);
    res.status(500).json({ error: String(error) });
  }
};

export const answerInquiry: RequestHandler = async (req, res) => {
  const inquiryId = Number(req.params.id);
  const { buyer_id, answer_text } = req.body as {
    buyer_id: number;
    answer_text: string;
  };

  if (!buyer_id || !answer_text) {
    return res.status(400).json({ error: "Missing buyer_id or answer_text" });
  }

  try {
    const answer = await prisma.inquiryAnswer.create({
      data: {
        inquiryId,
        buyerId: buyer_id,
        answerText: answer_text,
      },
    });

    res.json({
      id: answer.id,
      inquiry_id: answer.inquiryId,
      buyer_id,
      answer_text,
    });
  } catch (error) {
    console.error("❌ Error creating inquiry answer:", error);
    res.status(500).json({ error: String(error) });
  }
};

export const getBuyerInquiries: RequestHandler = async (req, res) => {
  const buyerId = Number(req.params.buyerId);

  try {
    // Get all tenders for this buyer with their inquiries
    const tendersWithInquiries = await prisma.tender.findMany({
      where: { buyerId },
      include: {
        inquiries: {
          include: {
            supplier: {
              select: {
                id: true,
                accountName: true,
                companyName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const result = await Promise.all(tendersWithInquiries.map(async (tender: any) => {
      // Fetch answers for all inquiries in this tender
      const inquiriesWithAnswers = await Promise.all(
        tender.inquiries.map(async (inquiry: any) => {
          const answer = await prisma.inquiryAnswer.findFirst({
            where: { inquiryId: inquiry.id },
            include: {
              buyer: {
                select: {
                  id: true,
                  accountName: true,
                },
              },
            },
          });
          return { inquiry, answer };
        })
      );

      return {
        tender: {
          id: tender.id,
          title: tender.title,
          referenceNumber: tender.referenceNumber,
          createdAt: tender.createdAt?.toISOString?.() ?? tender.createdAt,
          submitDeadline: tender.submitDeadline?.toISOString?.() ?? tender.submitDeadline,
          quiresDeadline: tender.quiresDeadline?.toISOString?.() ?? tender.quiresDeadline,
          statusId: tender.statusId,
        },
        inquiries: inquiriesWithAnswers.map(({ inquiry, answer }: any) => ({
          id: inquiry.id,
          questionText: inquiry.questionText,
          createdAt: inquiry.createdAt?.toISOString?.() ?? inquiry.createdAt,
          supplier: {
            id: inquiry.supplier.id,
            accountName: inquiry.supplier.accountName,
            companyName: inquiry.supplier.companyName,
          },
          answer: answer ? {
            id: answer.id,
            answerText: answer.answerText,
            createdAt: answer.createdAt?.toISOString?.() ?? answer.createdAt,
            buyer: {
              id: answer.buyer.id,
              accountName: answer.buyer.accountName,
            },
          } : null,
        })),
        totalInquiries: tender.inquiries.length,
        unansweredInquiries: inquiriesWithAnswers.filter((item: any) => !item.answer).length,
      };
    }));

    res.json(result);
  } catch (error) {
    console.error("❌ Error fetching buyer inquiries:", error);
    res.status(500).json({ error: String(error) });
  }
};
