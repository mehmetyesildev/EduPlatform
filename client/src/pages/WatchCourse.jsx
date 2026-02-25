import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails } from '../api/course';

export default function WatchCourse() {
    const { courseId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await getCourseDetails(courseId);
                // Backend'den gelen { course, videoCount, videos } yapısını alıyoruz
                setData(res.data?.data || res.data);
            } catch (err) {
                console.error("Kurs içeriği yüklenemedi");
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [courseId]);

    if (loading) return <div className="p-10 text-center font-bold text-slate-400 animate-pulse">İçerik Yükleniyor...</div>;
    if (!data) return <div className="p-10 text-center text-red-500">Kurs bulunamadı.</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {/* Üst Bilgi Paneli */}
            <header className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white">
                <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white mb-4 block text-sm">← Kütüphaneye Dön</button>
                <h1 className="text-3xl font-black uppercase italic tracking-tight">{data.course?.Title}</h1>
                <p className="text-slate-400 mt-2">{data.course?.Description}</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sol Taraf: Video Listesi */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold text-slate-800 px-2">Eğitim Videoları ({data.videoCount})</h2>
                    {data.videos?.length > 0 ? (
                        data.videos.map((video, index) => (
                            <div key={video._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center group hover:border-blue-500 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{video.Title}</h4>
                                        <p className="text-xs text-slate-400">{video.Duration} Dakika</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <a 
                                        href={`http://localhost/api/courses/videos/${video._id}/watch?token=${localStorage.getItem('token')}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-black hover:bg-blue-600 hover:text-white transition-all"
                                    >
                                        İZLE ▶
                                    </a>
                                    
                                    {/* ÖĞRENCİ İÇİN YENİ İNDİR BUTONU */}
                                    <a 
                                        href={`http://localhost/api/courses/videos/${video._id}/download?token=${localStorage.getItem('token')}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-black hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100"
                                    >
                                        İNDİR ⬇
                                    </a>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-10 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400 italic">
                            Bu kursa henüz video eklenmemiş.
                        </div>
                    )}
                </div>

                {/* Sağ Taraf: Kurs Künyesi */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 uppercase text-sm tracking-widest">Eğitmen Bilgisi</h3>
                        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                            <div className="text-2xl">👨‍🏫</div>
                            <p className="font-black text-slate-700">{data.course?.TeacherName || 'Bilinmiyor'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}