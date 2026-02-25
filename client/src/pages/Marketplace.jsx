import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCourses, getCourseDetails, buyCourse } from '../api/course';

export default function Marketplace() {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMarket = async () => {
            try {
                const res = await getAllCourses();
                // HATA BURADAYDI: Backend veriyi zaten 'data' anahtarında yolluyor. 
                // Axios'tan gelen response body içindeki 'data' listesini alıyoruz.
                setCourses(res.data || []); 
            } catch (err) {
                console.error("Market yükleme hatası:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchMarket();
    }, []);

    const handleShowDetails = async (courseId) => {
        try {
            const res = await getCourseDetails(courseId);
            // Burada da res.data.data yerine doğrudan paketten çıkan veriyi alıyoruz.
            setSelectedCourse(res.data); 
        } catch (err) {
            alert("Kurs detayları yüklenemedi.");
        }
    };

    const handleBuyAction = async (courseId) => {
        setBuying(true);
        try {
            await buyCourse(courseId);
            alert("Kurs kütüphanenize eklendi! 🎉");
            setSelectedCourse(null);
            // Akışın bozulmaması için satın alma sonrası kütüphaneye yönlendiriyoruz.
            navigate('/student'); 
        } catch (err) {
            // Backend'den gelen 11000 (Duplicate) veya yetki hatalarını yakalıyoruz.
            alert(err.response?.data?.message || "İşlem sırasında bir hata oluştu.");
        } finally {
            setBuying(false);
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-slate-400">Katalog Hazırlanıyor...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {/* Üst Bar: Sayfa başlığı ve geri dönüş kontrolü */}
            <header className="flex justify-between items-center bg-slate-900 p-8 rounded-3xl shadow-lg">
                <div>
                    <h1 className="text-3xl font-black text-white uppercase italic tracking-tight">Eğitim Kataloğu</h1>
                    <p className="text-slate-400 mt-2 text-sm">Geleceği inşa eden teknolojileri keşfedin.</p>
                </div>
                <button onClick={() => navigate(-1)} className="text-slate-300 hover:text-white font-bold text-sm bg-slate-800 px-4 py-2 rounded-lg transition-colors">← Geri Dön</button>
            </header>
            
            {/* Kurs Grid Alanı: Denormalize edilmiş öğretmen bilgisiyle listeleme */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {courses.length === 0 ? (
                    <p className="col-span-full text-center text-slate-400 italic py-10">Henüz yayında bir eğitim bulunmuyor.</p>
                ) : (
                    courses.map(course => (
                        <div key={course._id} className="bg-white border border-slate-200 p-5 rounded-2xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                            <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 min-h-[48px]">{course.Title}</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase mb-4">👨‍🏫 {course.TeacherName || 'Eğitmen'}</p>
                            
                            <div className="mt-auto flex justify-between items-end">
                                <span className="text-blue-600 font-black text-xl">{course.Price} TL</span>
                                <button onClick={() => handleShowDetails(course._id)} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-black hover:bg-blue-600 hover:text-white transition-all uppercase">İNCELE</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Kurs Detay Portalı: Satın alma ve içerik kontrolü */}
            {selectedCourse && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
                        <h2 className="text-2xl font-black text-slate-800 mb-2">{selectedCourse.course?.Title}</h2>
                        <p className="text-slate-500 text-sm mb-6 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">{selectedCourse.course?.Description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 text-center">
                                <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-1">Eğitmen</p>
                                <p className="font-bold text-blue-900">{selectedCourse.course?.TeacherName}</p> 
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-center">
                                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mb-1">İçerik</p>
                                <p className="font-bold text-emerald-900">{selectedCourse.videoCount} Eğitim Videosu</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={() => setSelectedCourse(null)} disabled={buying} className="flex-1 py-3 font-bold text-slate-400 hover:text-slate-600 rounded-2xl uppercase text-xs transition-colors">Vazgeç</button>
                            <button 
                                onClick={() => handleBuyAction(selectedCourse.course?._id)}
                                disabled={buying}
                                className="flex-[2] bg-blue-600 text-white py-3 rounded-2xl font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all uppercase text-xs disabled:opacity-50"
                            >
                                {buying ? 'ONAYLANIYOR...' : `HEMEN SATIN AL (${selectedCourse.course?.Price} TL)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}