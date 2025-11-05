import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';

interface BuyerContactDetails {
  id: number;
  company_name: string;
  phone: string;
  email: string;
  contact_person: string;
  commercial_phone: string;
  commercial_registration_number: string;
  city: string | null;
  domain: string | null;
  industry: string | null;
  description: string | null;
  created_at: string;
}

export default function BuyerContactDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { tenderId } = location.state || {};
  const [buyerData, setBuyerData] = useState<BuyerContactDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBuyerDetails = async () => {
      if (!tenderId) {
        setError('معرف المناقصة غير موجود');
        setLoading(false);
        return;
      }

      try {
        // Check if current supplier is authenticated
        const supplierSession = localStorage.getItem('currentSupplier') || localStorage.getItem('supplierSession');
        if (!supplierSession) {
          navigate('/supplier/signin');
          return;
        }

        const response = await fetch(`/api/tenders/${tenderId}/buyer-details`);
        
        if (response.ok) {
          const data = await response.json();
          setBuyerData(data);
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'خطأ في تحميل بيانات المشتري');
        }
      } catch (error) {
        console.error('Error fetching buyer details:', error);
        setError('حدث خطأ أثناء تحميل بيانات المشتري');
      } finally {
        setLoading(false);
      }
    };

    fetchBuyerDetails();
  }, [tenderId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <Header userType="supplier" />
        <div className="max-w-[920px] mx-auto px-6 py-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-tawreed-green mx-auto"></div>
            <p className="mt-4 text-gray-600">جاري تحميل بيانات المشتري...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !buyerData) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <Header userType="supplier" />
        <div className="max-w-[920px] mx-auto px-6 py-10">
          <div className="text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <span className="text-2xl">❌</span>
            </div>
            <h1 className="text-2xl font-bold text-red-600 mb-2">خطأ في تحميل البيانات</h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => navigate('/supplier/applied-tenders')}
              className="px-6 py-2 bg-tawreed-green text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              العودة إلى المناقصات المقدم عليها
            </button>
          </div>
        </div>
      </div>
    );
  }

  const buyer = buyerData;

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header userType="supplier" />
      <div className="max-w-[920px] mx-auto px-6 py-10">
        {/* Congratulations Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mb-6">
            <span className="text-4xl">🎉</span>
          </div>
          <h1 className="text-4xl font-bold text-green-600 mb-4">مبروك! لقد فزت بالمناقصة</h1>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <h2 className="text-xl font-semibold text-green-800 mb-2">تفاصيل التواصل مع المشتري</h2>
            <p className="text-green-700">تهانينا! لقد تم اختيارك كمورد فائز في هذه المناقصة</p>
          </div>
          <p className="text-gray-600">يرجى التواصل مع المشتري لإتمام التعاقد</p>
        </div>

        {/* Buyer Contact Information Card */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 pb-6 border-b border-gray-100">
            <div className="text-right">
              <h3 className="text-2xl font-bold text-gray-900">{buyer.company_name}</h3>
              <div className="text-sm text-gray-600 flex gap-2 mt-2">
                <span>السجل التجاري: {buyer.commercial_registration_number}</span>
                {buyer.city && (
                  <>
                    <span>•</span>
                    <span>{buyer.city}</span>
                  </>
                )}
                {buyer.domain && (
                  <>
                    <span>•</span>
                    <span>{buyer.domain}</span>
                  </>
                )}
              </div>
            </div>
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
              {buyer.company_name.charAt(0)}
            </div>
          </div>

          {/* Company Description */}
          {buyer.description && (
            <div className="py-6 border-b border-gray-100">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">نبذة عن الشركة</h4>
              <p className="text-gray-700 leading-relaxed">{buyer.description}</p>
              {buyer.industry && (
                <div className="mt-3">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {buyer.industry}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Contact Information Grid */}
          <div className="py-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">معلومات التواصل</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Phone */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                    </svg>
                  </div>
                  <span className="font-medium text-green-800">رقم الهاتف</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-bold text-green-900 text-lg">{buyer.phone}</div>
                  <a 
                    href={`tel:${buyer.phone}`}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    اتصال
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                  <span className="font-medium text-blue-800">البريد الإلكتروني</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-bold text-blue-900 text-lg break-all">{buyer.email}</div>
                  <a 
                    href={`mailto:${buyer.email}`}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    إرسال
                  </a>
                </div>
              </div>

              {/* Contact Person */}
              <div className="md:col-span-2 bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="font-medium text-gray-800">الشخص المسؤول</span>
                </div>
                <div className="font-bold text-gray-900 text-lg">{buyer.contact_person}</div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-6 mt-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-yellow-800 mb-2">الخطوات التالية</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• تواصل مع الشخص المسؤول لتنسيق بداية المشروع</li>
                  <li>• راجع تفاصيل العقد والجدول الزمني المطلوب</li>
                  <li>• تأكد من توفير جميع المتطلبات والوثائق اللازمة</li>
                  <li>• احتفظ بنسخة من بيانات التواصل هذه</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 pt-6 border-t border-gray-100 mt-6">
            <div className="flex gap-3">
              <a 
                href={`tel:${buyer.phone}`}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                اتصال مباشر
              </a>
              <a 
                href={`mailto:${buyer.email}`}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                إرسال بريد إلكتروني
              </a>
            </div>
            <button 
              onClick={() => navigate('/supplier/applied-tenders')}
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              العودة إلى مناقصاتي
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}