import React, { useState, useEffect } from 'react';
import { X, Trophy, Building2, DollarSign, Calendar, Award } from 'lucide-react';

interface WinningSupplier {
  supplierName: string;
  companyName: string;
  offerPrice: number;
  awardedDate?: string;
  tenderTitle: string;
  referenceNumber?: string;
}

interface WinningSupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenderId: string;
}

export default function WinningSupplierModal({ 
  isOpen, 
  onClose, 
  tenderId 
}: WinningSupplierModalProps) {
  const [winner, setWinner] = useState<WinningSupplier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && tenderId) {
      fetchWinnerData();
    }
  }, [isOpen, tenderId]);

  const fetchWinnerData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/tenders/${tenderId}/winner`);
      if (!response.ok) {
        throw new Error('فشل في تحميل بيانات المورد الفائز');
      }
      const data = await response.json();
      setWinner(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" dir="rtl">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-auto animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">المورد الفائز</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">جاري تحميل بيانات المورد الفائز...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-red-500" />
              </div>
              <p className="text-red-600 font-medium">{error}</p>
              <button 
                onClick={fetchWinnerData}
                className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : winner ? (
            <div className="space-y-6">
              {/* Winner Badge */}
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">تم اختيار المورد الفائز</h3>
                <p className="text-sm text-gray-600">للمناقصة رقم {winner.referenceNumber}</p>
              </div>

              {/* Winner Information */}
              <div className="space-y-4">
                {/* Supplier Name */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">اسم الشركة</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900 mr-8">{winner.companyName}</p>
                </div>

                {/* Contact Person */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-bold">م</span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">المسؤول</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900 mr-8">{winner.supplierName}</p>
                </div>

                {/* Winning Price */}
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center gap-3 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-green-700">قيمة العرض الفائز</span>
                  </div>
                  <p className="text-2xl font-bold text-green-800 mr-8">
                    {winner.offerPrice.toLocaleString('en-US')} ريال
                  </p>
                </div>

                {/* Award Date */}
                {winner.awardedDate && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">تاريخ الترسية</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900 mr-8">
                      {new Date(winner.awardedDate).toLocaleDateString('en-US', { calendar: 'gregory' })}
                    </p>
                  </div>
                )}
              </div>

              {/* Tender Title */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="text-sm font-medium text-blue-700 mb-2">عنوان المناقصة</h4>
                <p className="text-blue-900 font-medium leading-relaxed">{winner.tenderTitle}</p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
          <button 
            onClick={onClose}
            className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}