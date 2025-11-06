/*
  Warnings:

  - A unique constraint covering the columns `[inquiry_id]` on the table `InquiryAnswer` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "InquiryAnswer_inquiry_id_key" ON "InquiryAnswer"("inquiry_id");
