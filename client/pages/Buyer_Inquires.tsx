import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';

interface TenderWithQueries {
  id: string;
  title: string;
  company: string;
  referenceNumber: string;
  publishDate: string;
  offerDeadline: string;
  inquiryDeadline: string;
  totalQueries: number;
  unreadQueries: number;
  lastQueryDate: string;
  status: 'active' | 'near_deadline' | 'expired';
  remainingDays: number;
}

export default function Buyer_Inquires() {
  const navigate = useNavigate();
  const [tendersWithQueries, setTendersWithQueries] = useState<TenderWithQueries[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentBuyer, setCurrentBuyer] = useState<any>(null);

  // Check buyer authentication
  useEffect(() => {
    const buyerData = localStorage.getItem('currentBuyer');
    if (buyerData) {
      setCurrentBuyer(JSON.parse(buyerData));
    } else {
      navigate('/buyer/signin');
    }
  }, [navigate]);

  // Fetch tenders with queries
  useEffect(() => {
    async function loadTendersWithQueries() {
      if (!currentBuyer) return;
      
      try {
        setLoading(true);
        // Mock data for now - replace with actual API call
        const mockData: TenderWithQueries[] = [
          {
            id: '1',
            title: 'تطوير نظام إدارة المحتوى الرقمي',
            company: 'شركة التقنية المتقدمة',
            referenceNumber: '#T-2024-001',
            publishDate: '2024-10-15',
            offerDeadline: '2024-11-20',
            inquiryDeadline: '2024-11-15',
            totalQueries: 8,
            unreadQueries: 3,
            lastQueryDate: '2024-11-03',
            status: 'active',
            remainingDays: 15
          },
          {
            id: '2',
            title: 'إنشاء بوابة إلكترونية للخدمات الحكومية',
            company: 'مؤسسة الحلول الذكية',
            referenceNumber: '#T-2024-002',
            publishDate: '2024-10-20',
            offerDeadline: '2024-11-25',
            inquiryDeadline: '2024-11-18',
            totalQueries: 12,
            unreadQueries: 5,
            lastQueryDate: '2024-11-04',
            status: 'active',
            remainingDays: 20
          },
          {
            id: '3',
            title: 'تطوير تطبيق الهاتف المحمول للمبيعات',
            company: 'شركة الابتكار التقني',
            referenceNumber: '#T-2024-003',
            publishDate: '2024-09-30',
            offerDeadline: '2024-11-10',
            inquiryDeadline: '2024-11-05',
            totalQueries: 6,
            unreadQueries: 0,
            lastQueryDate: '2024-11-01',
            status: 'near_deadline',
            remainingDays: 5
          }
        ];
        
        setTendersWithQueries(mockData);
      } catch (error) {
        console.error('Error loading tenders with queries:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadTendersWithQueries();
  }, [currentBuyer]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'near_deadline': return 'text-orange-600 bg-orange-100';
      case 'expired': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'نشطة';
      case 'near_deadline': return 'قريبة الانتهاء';
      case 'expired': return 'منتهية';
      default: return 'غير معروف';
    }
  };

  const handleReplyToQueries = (tenderId: string) => {
    navigate(`/tender/${tenderId}/quires`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header userType="buyer" />
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        
        {/* Page Header */}
        <div className="mb-8" dir="rtl">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">الاستفسارات</h1>
          <p className="text-gray-600">تتبع استفسارات الموردين على مناقصاتك والرد عليها</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 text-center" dir="rtl">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="text-2xl font-bold text-blue-600 mb-1">{tendersWithQueries.reduce((sum, t) => sum + t.totalQueries, 0)}</div>
            <div className="text-sm text-gray-600">إجمالي الاستفسارات</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 text-center" dir="rtl">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2L3 7v3h2v8h10v-8h2V7l-7-5zM8 16H6v-2h2v2zm0-4H6v-2h2v2zm4 4h-2v-2h2v2zm0-4h-2v-2h2v2z"/>
              </svg>
            </div>
            <div className="text-2xl font-bold text-orange-600 mb-1">{tendersWithQueries.reduce((sum, t) => sum + t.unreadQueries, 0)}</div>
            <div className="text-sm text-gray-600">استفسارات غير مقروءة</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 text-center" dir="rtl">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="text-2xl font-bold text-green-600 mb-1">{tendersWithQueries.length}</div>
            <div className="text-sm text-gray-600">مناقصات بها استفسارات</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 text-center" dir="rtl">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="text-2xl font-bold text-purple-600 mb-1">{tendersWithQueries.filter(t => t.unreadQueries > 0).length}</div>
            <div className="text-sm text-gray-600">تحتاج رد عاجل</div>
          </div>
        </div>

        {/* Tenders with Queries */}
        <div className="bg-white rounded-lg shadow-sm p-6" dir="rtl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">المناقصات التي بها استفسارات</h2>
            <div className="flex items-center gap-4">
              <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">جميع المناقصات</option>
                <option value="unread">بها استفسارات غير مقروءة</option>
                <option value="active">النشطة فقط</option>
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="recent">الأحدث أولاً</option>
                <option value="queries">الأكثر استفساراً</option>
                <option value="deadline">قريبة الانتهاء</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6 animate-pulse">
                  <div className="h-6 bg-gray-200 rounded mb-4 w-2/3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : tendersWithQueries.length > 0 ? (
            <div className="space-y-4">
              {tendersWithQueries.map((tender) => (
                <div key={tender.id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{tender.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>الرقم المرجعي: {tender.referenceNumber}</span>
                        <span>تاريخ النشر: {tender.publishDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(tender.status)}`}>
                        {getStatusText(tender.status)}
                      </span>
                      {tender.unreadQueries > 0 && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          {tender.unreadQueries} جديد
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tender.totalQueries}</div>
                        <div className="text-xs text-gray-500">إجمالي الاستفسارات</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2L3 7v3h2v8h10v-8h2V7l-7-5zM8 16H6v-2h2v2zm0-4H6v-2h2v2zm4 4h-2v-2h2v2zm0-4h-2v-2h2v2z"/>
                      </svg>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tender.unreadQueries}</div>
                        <div className="text-xs text-gray-500">غير مقروء</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tender.remainingDays} يوم</div>
                        <div className="text-xs text-gray-500">متبقي للانتهاء</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tender.lastQueryDate}</div>
                        <div className="text-xs text-gray-500">آخر استفسار</div>
                      </div>
                    </div>
                  </div>

                  {/* Deadlines */}
                  <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm">
                      <span className="text-gray-600">موعد انتهاء الاستفسارات: </span>
                      <span className="font-medium text-gray-900">{tender.inquiryDeadline}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-600">موعد انتهاء تقديم العروض: </span>
                      <span className="font-medium text-gray-900">{tender.offerDeadline}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleReplyToQueries(tender.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-tawreed-green text-white rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        الرد على الاستفسارات
                      </button>
                      
                      <Link 
                        to={`/tender/${tender.id}`}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                        </svg>
                        عرض المناقصة
                      </Link>
                    </div>

                    <div className="text-sm text-gray-500">
                      آخر تحديث: {tender.lastQueryDate}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد استفسارات</h3>
              <p className="text-gray-600 mb-6">لم يتم طرح أي استفسارات على مناقصاتك بعد</p>
              <Link 
                to="/tenders/active"
                className="inline-flex items-center gap-2 px-6 py-3 bg-tawreed-green text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                عرض المناقصات النشطة
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
