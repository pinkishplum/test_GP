import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';

interface Inquiry {
  id: number;
  tender_id: number;
  question_text: string;
  created_at: string;
  answer_text: string | null;
  answer_at: string | null;
  buyer_name: string | null;
  supplier: {
    id: number;
    account_name: string;
    company_name: string;
    account_email: string;
    account_phone: string;
    commercial_registration_number: string;
    city: string | null;
  } | null;
}

export default function Quires() {
  const { id } = useParams();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [activeId, setActiveId] = useState<number | null>(null);
  const [userType, setUserType] = useState<'buyer' | 'supplier'>('buyer');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  // Detect user type and get user data
  useEffect(() => {
    const buyerData = localStorage.getItem('currentBuyer');
    const supplierData = localStorage.getItem('currentSupplier') || localStorage.getItem('supplierSession');
    
    if (supplierData && !buyerData) {
      setUserType('supplier');
      setCurrentUser(JSON.parse(supplierData));
    } else if (buyerData) {
      setUserType('buyer');
      setCurrentUser(JSON.parse(buyerData));
    }
  }, []);

  // Fetch inquiries for the tender
  useEffect(() => {
    async function fetchInquiries() {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await fetch(`/api/tenders/${id}/inquiries`);
        if (!response.ok) {
          throw new Error('Failed to fetch inquiries');
        }
        const data: Inquiry[] = await response.json();
        setInquiries(data);
        
        // Set first inquiry as active if available
        if (data.length > 0) {
          setActiveId(data[0].id);
        }
      } catch (error) {
        console.error('Error fetching inquiries:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchInquiries();
  }, [id]);

  async function sendAnswer() {
    if (!activeId || !reply.trim() || !currentUser) return;
    
    try {
      setSubmittingAnswer(true);
      const response = await fetch(`/api/inquiries/${activeId}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          buyer_id: currentUser.id,
          answer_text: reply.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      // Update the local state to show the new answer
      setInquiries((prev) => 
        prev.map((iq) => 
          iq.id === activeId 
            ? { 
                ...iq, 
                answer_text: reply.trim(),
                answer_at: new Date().toISOString(),
                buyer_name: currentUser.accountName 
              } 
            : iq
        )
      );
      setReply('');
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('حدث خطأ في إرسال الإجابة. يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmittingAnswer(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header userType={userType} />
      <div className="max-w-[1100px] mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              {userType === 'buyer' ? 'الاستفسارات' : 'الاستفسارات العامة'} {id ? `- #${id}` : ''}
            </h1>
            <p className="text-sm text-gray-500">
              {userType === 'buyer' 
                ? 'قائمة الاستفسارات الواردة من الموردين للمناقصة. اجب عن الاستفسارات لتوضيح المتطلبات.'
                : 'استفسارات وإجابات عامة من الموردين الآخرين حول هذه المناقصة'
              }
            </p>
          </div>
          <div className="flex items-center gap-3">
            {userType === 'supplier' && (
              <Link 
                to={`/tender/${id}/chat`} 
                className="px-4 py-2 bg-tawreed-green text-white rounded-lg hover:bg-green-600"
              >
                استفسار خاص
              </Link>
            )}
            <Link to={`/tender/${id ?? ''}`} className="px-3 py-2 border rounded">عودة للتفاصيل</Link>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-tawreed-green mx-auto mb-4"></div>
            <p className="text-gray-600">جاري تحميل الاستفسارات...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد استفسارات</h3>
            <p className="text-gray-600">
              {userType === 'buyer' 
                ? 'لم يتم طرح أي استفسارات على هذه المناقصة بعد'
                : 'لا توجد استفسارات عامة لهذه المناقصة'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <aside className="lg:col-span-1 bg-white rounded shadow p-4">
              <h4 className="text-right font-semibold mb-3">قائمة الاستفسارات</h4>
              <div className="space-y-2">
                {inquiries.map((iq) => (
                  <button
                    key={iq.id}
                    onClick={() => setActiveId(iq.id)}
                    className={`w-full text-right px-3 py-2 rounded transition-colors ${
                      activeId === iq.id ? 'bg-tawreed-green text-white' : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm truncate">
                        {userType === 'buyer' || (userType === 'supplier' && currentUser?.id === iq.supplier?.id) ? (iq.supplier?.company_name || 'مورد غير معروف') : 'مورد غير معروف'}
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-xs">
                          {new Date(iq.created_at).toLocaleDateString('en-US', { calendar: 'gregory' })}
                        </div>
                        {iq.answer_text ? (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full mt-1">
                            مجاب
                          </span>
                        ) : (
                          <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full mt-1">
                            بحاجة لرد
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </aside>

            <main className="lg:col-span-2">
              <div className="bg-white rounded shadow p-4 mb-4">
                <h4 className="text-right font-semibold">تفاصيل الاستفسار</h4>
                <div className="mt-4">
                  {inquiries.map((iq) => (
                    <div key={iq.id} className={`${activeId === iq.id ? '' : 'hidden'}`}>
                      <div className="text-right text-sm text-gray-600 mb-3">
                        <span>من: {userType === 'buyer' || (userType === 'supplier' && currentUser?.id === iq.supplier?.id) ? (iq.supplier?.company_name || 'مورد غير معروف') : 'مورد غير معروف'}</span>
                        <span className="mx-2">—</span>
                        <span>{new Date(iq.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          calendar: 'gregory'
                        })}</span>
                      </div>
                      
                      <div className="mt-2 p-4 bg-gray-50 rounded text-right border-r-4 border-blue-500">
                        <h5 className="font-medium text-gray-800 mb-2">الاستفسار:</h5>
                        <p className="text-gray-700">{iq.question_text}</p>
                      </div>

                      {iq.supplier && (userType === 'buyer' || (userType === 'supplier' && currentUser?.id === iq.supplier?.id)) && (
                        <div className="mt-4 p-4 bg-blue-50 rounded text-right border border-blue-200">
                          <h5 className="font-medium text-blue-900 mb-3">معلومات الموردين:</h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="text-sm">
                              <span className="text-gray-600">اسم الحساب: </span>
                              <span className="font-medium text-gray-900">{iq.supplier.account_name}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">اسم الشركة: </span>
                              <span className="font-medium text-gray-900">{iq.supplier.company_name}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">البريد الإلكتروني: </span>
                              <span className="font-medium text-gray-900 dir-ltr">{iq.supplier.account_email}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">الهاتف: </span>
                              <span className="font-medium text-gray-900 dir-ltr">{iq.supplier.account_phone}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">رقم التسجيل التجاري: </span>
                              <span className="font-medium text-gray-900">{iq.supplier.commercial_registration_number}</span>
                            </div>
                            {iq.supplier.city && (
                              <div className="text-sm">
                                <span className="text-gray-600">المدينة: </span>
                                <span className="font-medium text-gray-900">{iq.supplier.city}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {iq.answer_text && (
                        <div className="mt-4 p-4 bg-green-50 rounded text-right border-r-4 border-green-500">
                          <h5 className="font-medium text-green-800 mb-2">الإجابة:</h5>
                          <p className="text-green-700 mb-2">{iq.answer_text}</p>
                          {iq.answer_at && (
                            <div className="text-sm text-green-600">
                              تم الرد بواسطة: {iq.buyer_name} في {new Date(iq.answer_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                calendar: 'gregory'
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {userType === 'buyer' && activeId && (
                <div className="bg-white rounded shadow p-4">
                  <h5 className="text-right font-semibold mb-3">
                    {inquiries.find(iq => iq.id === activeId)?.answer_text ? 'تعديل الإجابة' : 'أجب على الاستفسار'}
                  </h5>
                  <textarea 
                    value={reply} 
                    onChange={(e) => setReply(e.target.value)} 
                    placeholder="أدخل إجابتك هنا..."
                    className="w-full mt-3 border rounded-lg px-4 py-3 text-right focus:ring-2 focus:ring-tawreed-green focus:border-transparent" 
                    rows={4}
                    disabled={submittingAnswer}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-gray-500">
                      سيتم إرسال الإجابة إلى جميع الموردين المهتمين
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setReply('')} 
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        disabled={submittingAnswer}
                      >
                        مسح
                      </button>
                      <button 
                        onClick={sendAnswer} 
                        className="px-6 py-2 bg-tawreed-green text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!reply.trim() || submittingAnswer}
                      >
                        {submittingAnswer ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            جاري الإرسال...
                          </div>
                        ) : (
                          'إرسال الإجابة'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {userType === 'supplier' && (
                <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium text-blue-900">معلومة</span>
                  </div>
                  <p className="text-sm text-blue-800 mr-8">
                    هذه الاستفسارات والإجابات مرئية لجميع الموردين. .
                  </p>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
