import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudentCourses } from '../api/course'; 

export default function StudentHome() {
    const [myCourses, setMyCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLibrary = async () => {
            try {
                // Backend'den aggregate edilmiş kurs listesini çeker
                const res = await getStudentCourses();
                // Axios response yapısına göre veriyi setle
                setMyCourses(res.data?.data || res.data || []);
            } catch (err) { 
                console.error("Kütüphane verisi alınamadı", err); 
            } finally { 
                setLoading(false); 
            }
        };
        fetchLibrary();
    }, []);

    if (loading) return <div className="p-10 text-center font-bold text-slate-400 animate-pulse">Eğitimleriniz Hazırlanıyor...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {/* Üst Bilgi ve Market Yönlendirme (MOBİL İÇİN DÜZELTİLDİ) */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4 sm:gap-0">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Kütüphanem</h1>
                    <p className="text-slate-500 text-sm mt-1">Satın aldığınız eğitimler burada listelenir.</p>
                </div>
                <button 
                    onClick={() => navigate('/student/marketplace')} 
                    className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-xs hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all uppercase tracking-widest text-center"
                >
                    EĞİTİM MARKETİ 🛒
                </button>
            </div>

            {/* Kurs Listeleme Grid Yapısı */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {myCourses.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 italic font-medium">Henüz bir eğitim satın almadınız. Katalogdan yeni şeyler öğrenmeye başlayın!</p>
                    </div>
                ) : (
                    myCourses.map(course => (
                        <div key={course._id} className="bg-white border-2 border-slate-100 p-6 rounded-3xl flex flex-col hover:border-blue-500 transition-all shadow-sm">
                            <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{course.Title}</h3>
                            <p className="text-xs text-slate-500 mb-6 line-clamp-3 leading-relaxed">{course.Description}</p>
                            <button 
                                onClick={() => navigate(`/student/course/${course._id}`)}
                                className="mt-auto w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-xs hover:bg-black transition-all uppercase tracking-widest"
                            >
                                EĞİTİMİ İZLE ▶
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}