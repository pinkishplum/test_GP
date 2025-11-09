import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import TenderCard from "../components/TenderCard";
import { fetchTenders } from "../utils/tenderUtils";
import { Tender } from "@shared/api";

export default function BuyerHome() {
  const [currentBuyer, setCurrentBuyer] = useState<any>(null);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProposals: 0,
    awardedTenders: 0,
    activeTenders: 0,
    activeSuppliers: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const buyerData = localStorage.getItem("currentBuyer");
    if (buyerData) setCurrentBuyer(JSON.parse(buyerData));
    else navigate("/buyer/signin");
  }, [navigate]);

  // Fetch tenders from API - only for current buyer with priority ordering
  useEffect(() => {
    async function loadTenders() {
      try {
        setLoading(true);
        // Fetch all tenders for current buyer
        const fetchedTenders = await fetchTenders(currentBuyer.id);
        
        // Sort tenders by priority:
        // 1. Tenders near submit deadline (status 1 - ACTIVE)
        // 2. Tenders in AWARDING status (status 2)
        // 3. All other tenders including FINISHED (status 3)
        const sortedTenders = fetchedTenders.sort((a, b) => {
          const now = new Date();
          
          // Priority 1: Active tenders near deadline (within 7 days)
          if (a.status_id === 1 && b.status_id === 1) {
            const aDeadline = a.submit_deadline ? new Date(a.submit_deadline) : null;
            const bDeadline = b.submit_deadline ? new Date(b.submit_deadline) : null;
            
            if (aDeadline && bDeadline) {
              const aDaysLeft = Math.ceil((aDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              const bDaysLeft = Math.ceil((bDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              
              // Prioritize tenders with closer deadlines
              return aDaysLeft - bDaysLeft;
            }
          }
          
          // Priority 2: AWARDING status comes before others
          if (a.status_id === 2 && b.status_id !== 2) return -1;
          if (a.status_id !== 2 && b.status_id === 2) return 1;
          
          // Priority 3: ACTIVE comes before FINISHED
          if (a.status_id === 1 && b.status_id === 3) return -1;
          if (a.status_id === 3 && b.status_id === 1) return 1;
          
          // Default: sort by publish date (newest first)
          return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
        });

        setTenders(sortedTenders);
      } catch (error) {
        console.error('Error loading tenders:', error);
      } finally {
        setLoading(false);
      }
    }
    
    if (currentBuyer) {
      loadTenders();
    }
  }, [currentBuyer]);

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      if (!currentBuyer?.id) return;
      
      try {
        setStatsError(null);
        const response = await fetch(`/api/buyers/${currentBuyer.id}/stats`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStatsError('فشل في تحميل الإحصائيات');
        // Keep default values on error
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, [currentBuyer]);  if (!currentBuyer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="text-lg">جاري التحميل...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header userType="buyer" />
      <div className="max-w-[1400px] mx-auto px-8 py-6">

        {/* Page title + CTA */}
        <div className="text-right mb-6">
          <h1 className="text-2xl font-bold text-tawreed-text-dark">
            منصة <span className="text-tawreed-green">توريد</span> الذكية للمشتريات
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            منصة المشتريات المدعومة بالذكاء الاصطناعي لتبسيط عمليات الشراء وتحسين الكفاءة
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <button className="bg-tawreed-green text-white px-6 py-2 rounded-full shadow">
            استكشف المناقصات الذكية
          </button>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Link to="/tenders/new" className="bg-tawreed-green text-white px-3 py-1 rounded-md inline-flex items-center">
                نشر مناقصة جديدة
              </Link>
            </div>
            <div className="text-right">
              <h3 className="text-base font-semibold">الإحصائيات الحية</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* card 1 - Total Proposals */}
            <div className="bg-white p-6 rounded-lg shadow-sm text-right flex items-center gap-4">
              <div className="w-14 h-14 bg-green-50 rounded-lg flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="#16a34a" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">عروض مقدمة</div>
                <div className="text-2xl font-bold text-tawreed-green">
                  {loadingStats ? (
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-20"></div>
                  ) : statsError ? (
                    <span className="text-red-500 text-sm">خطأ</span>
                  ) : (
                    stats.totalProposals.toLocaleString('en-US')
                  )}
                </div>
                <div className="text-xs text-gray-500">إجمالي العروض على مناقصاتك</div>
              </div>
            </div>
            
            {/* card 2 - Awarded Tenders */}
            <div className="bg-white p-6 rounded-lg shadow-sm text-right flex items-center gap-4">
              <div className="w-14 h-14 bg-yellow-50 rounded-lg flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M3 17l3-3 4 4 8-8 3 3" stroke="#c59f10" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">مناقصات تم ترسيتها</div>
                <div className="text-2xl font-bold text-tawreed-green">
                  {loadingStats ? (
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                  ) : statsError ? (
                    <span className="text-red-500 text-sm">خطأ</span>
                  ) : (
                    stats.awardedTenders.toLocaleString('en-US')
                  )}
                </div>
                <div className="text-xs text-gray-500">مناقصاتك المكتملة والمرسّاة</div>
              </div>
            </div>
            
            {/* card 3 - Active Tenders */}
            <div className="bg-white p-6 rounded-lg shadow-sm text-right flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-50 rounded-lg flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zM6 20v-1c0-2.21 1.79-4 4-4h4c2.21 0 4 1.79 4 4v1" stroke="#1e40af" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">مناقصات نشطة</div>
                <div className="text-2xl font-bold text-tawreed-green">
                  {loadingStats ? (
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-12"></div>
                  ) : statsError ? (
                    <span className="text-red-500 text-sm">خطأ</span>
                  ) : (
                    stats.activeTenders.toLocaleString('en-US')
                  )}
                </div>
                <div className="text-xs text-gray-500">مناقصاتك قيد الاستقبال</div>
              </div>
            </div>
            
            {/* card 4 - Active Suppliers */}
            <div className="bg-white p-6 rounded-lg shadow-sm text-right flex items-center gap-4">
              <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M9 12a4 4 0 1 1 6 0" stroke="#15803d" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M21 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" stroke="#15803d" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">موردين متفاعلين</div>
                <div className="text-2xl font-bold text-tawreed-green">
                  {loadingStats ? (
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-12"></div>
                  ) : statsError ? (
                    <span className="text-red-500 text-sm">خطأ</span>
                  ) : (
                    stats.activeSuppliers.toLocaleString('en-US')
                  )}
                </div>
                <div className="text-xs text-gray-500">موردين قدموا عروض لمناقصاتك</div>
              </div>
            </div>
          </div>
        </div>

        {/* Priority Tenders Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link 
              to="/tenders/active" 
              className="text-tawreed-green hover:text-green-600 text-sm font-medium"
            >
              عرض جميع المناقصات ←
            </Link>
            <h3 className="text-lg font-semibold text-gray-900">مناقصاتك المهمة</h3>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                    <div className="h-20 bg-gray-200 rounded mb-4"></div>
                    <div className="h-10 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : tenders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tenders.slice(0, 3).map((tender) => (
                <div key={tender.id} className="relative">
                  {/* Priority Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    {(() => {
                      if (tender.status_id === 1 && tender.submit_deadline) {
                        const daysLeft = Math.ceil(
                          (new Date(tender.submit_deadline).getTime() - new Date().getTime()) / 
                          (1000 * 60 * 60 * 24)
                        );
                      
                      }
                    
                 
                      return null;
                    })()}
                  </div>
                  
                  <TenderCard
                    tender={tender}
                    userType="buyer"
                    onViewOffers={(tenderId) => navigate(`/tender/${tenderId}/offers`)}
                    className="h-full"
                  />
                </div>
              ))}
              
              {/* Add more placeholder cards if less than 3 tenders */}
              {tenders.length < 3 && (
                Array.from({ length: 3 - tenders.length }).map((_, index) => (
                  <div key={`placeholder-${index}`} className="bg-white rounded-xl p-6 shadow-sm border-2 border-dashed border-gray-200 flex flex-col items-center justify-center min-h-[300px]">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </div>
                      <div className="text-gray-500 text-sm mb-3">مكان للمناقصة التالية</div>
                      <Link 
                        to="/tenders/new" 
                        className="text-tawreed-green hover:text-green-600 text-sm font-medium"
                      >
                        إنشاء مناقصة جديدة
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm border-2 border-dashed border-gray-200 flex flex-col items-center justify-center min-h-[300px]">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="text-gray-500 mb-3">
                      {index === 0 ? 'لا توجد مناقصات حالياً' : 'جاهز لمناقصة جديدة'}
                    </div>
                    <Link 
                      to="/tenders/new" 
                      className="inline-block bg-tawreed-green text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 transition-colors"
                    >
                      إنشاء مناقصة
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10">
          <div className="bg-green-50 rounded-lg p-8">
            <div className="max-w-[1100px] mx-auto flex items-center justify-between">
              <div className="text-right">
                <h4 className="text-lg font-semibold">ابدأ مشروعك القادم</h4>
                <p className="text-sm text-gray-600">استخدم منصة توريد لإنشاء مناقصة جديدة والعثور على أفضل الموردين</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-white border rounded">استعراض الموردين</button>
                <Link to="/tenders/new" className="px-4 py-2 bg-tawreed-green text-white rounded inline-block text-center">
                  انشاء مناقصة جديدة
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
