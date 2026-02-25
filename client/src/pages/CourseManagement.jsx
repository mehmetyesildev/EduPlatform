import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails, uploadVideo, deleteVideo, publishCourse } from '../api/course';

export default function CourseManagement() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [videoForm, setVideoForm] = useState({ Title: '', file: null });
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);

    useEffect(() => { loadData(); }, [courseId]);

    const loadData = async () => {
        try {
            const res = await getCourseDetails(courseId);
            setData(res.data?.data || res.data);
        } catch (err) { alert("Kurs bilgileri alınamadı."); }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!videoForm.file) return alert("Lütfen video seçin");

        const formData = new FormData();
        formData.append('Title', videoForm.Title);
        formData.append('Duration', 0); // DB patlamasın diye eski haliyle (0) kalıyor
        formData.append('video', videoForm.file);

        setUploading(true);
        try {
            await uploadVideo(courseId, formData, (p) => setProgress(p));
            
            setVideoForm({ Title: '', file: null }); 
            const fileInput = document.getElementById('vidInput');
            if (fileInput) fileInput.value = '';
            
            loadData(); 
        } catch (err) { alert("Video yüklenirken hata oluştu."); }
        finally { setUploading(false); setProgress(0); }
    };

    const handlePublish = async () => {
        try {
            await publishCourse(courseId);
            alert("Kurs başarıyla yayınlandı!");
            navigate('/teacher'); 
        } catch (err) { alert("Yayınlama başarısız."); }
    };

    if (!data) return <div className="p-10 text-center font-bold">Stüdyo Yükleniyor...</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <header className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/teacher')} className="text-slate-500 font-bold hover:text-slate-800">← Ana Sayfaya Dön</button>
                    <h2 className="text-xl font-bold border-l-2 pl-4 border-slate-200">{data.course?.Title}</h2>
                </div>
                {!data.course?.IsPublished && (
                    <button onClick={handlePublish} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 transition-colors">
                        PAYLAŞ (YAYINLA)
                    </button>
                )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4">Tekli Video Yükleme</h3>
                        <form onSubmit={handleUpload} className="space-y-4">
                            
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                    VİDEO BAŞLIĞI
                                </label>
                                <input 
                                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                                    placeholder="Örn: 1. Bölüm - Giriş" 
                                    value={videoForm.Title} 
                                    onChange={e => setVideoForm({...videoForm, Title: e.target.value})} 
                                    required 
                                />
                            </div>
                            
                            <div className="relative">
                                <input 
                                    id="vidInput" 
                                    type="file" 
                                    accept="video/*" 
                                    className="hidden" 
                                    onChange={e => setVideoForm({...videoForm, file: e.target.files[0]})} 
                                    required 
                                />
                                <label 
                                    htmlFor="vidInput" 
                                    className="cursor-pointer flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 rounded-lg p-4 text-sm font-bold text-slate-500 hover:bg-blue-50 hover:border-blue-500 transition-all text-center"
                                >
                                    {videoForm.file ? (
                                        <span className="text-blue-600 line-clamp-1">{videoForm.file.name}</span>
                                    ) : (
                                        <span>📁 DOSYA SEÇ (Tıklayın)</span>
                                    )}
                                </label>
                            </div>
                            
                            <button disabled={uploading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 transition-colors">
                                {uploading ? `%${progress} YÜKLENİYOR` : 'BİLGİSAYARDAN YÜKLE'}
                            </button>
                            {uploading && (
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                                </div>
                            )}
                        </form>
                    </section>
                </div>

                <div className="lg:col-span-2">
                    <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[300px]">
                        <h3 className="font-bold text-slate-800 mb-4">Yüklediğim Videolar ({data.videos?.length || 0})</h3>
                        {data.videos?.length === 0 ? <p className="text-slate-500 text-sm">Hiç video yüklenmedi.</p> : (
                            <div className="space-y-3">
                                {data.videos?.map((vid, idx) => (
                                    <div key={vid._id} className="flex justify-between items-center p-3 bg-slate-50 border rounded-lg hover:bg-slate-100 transition-colors">
                                        <div className="flex flex-col">
                                            {/* SÜRE GÖSTERİMİ KALDIRILDI, SADECE BAŞLIK KALDI */}
                                            <span className="font-semibold text-slate-700 text-sm">{idx + 1}. {vid.Title}</span>
                                        </div>

                                        <div className="flex gap-2">
                                            <a 
                                                href={`http://localhost/api/courses/videos/${vid._id}/watch?token=${localStorage.getItem('token')}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded text-xs font-bold hover:bg-indigo-200 transition-colors flex items-center"
                                            >
                                                İZLE
                                            </a>
                                            
                                            <a 
                                                href={`http://localhost/api/courses/videos/${vid._id}/download?token=${localStorage.getItem('token')}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-bold hover:bg-green-200 transition-colors flex items-center"
                                            >
                                                📥 İNDİR
                                            </a>

                                            <button onClick={async () => { if(window.confirm('Video silinsin mi?')) { await deleteVideo(courseId, vid._id); loadData(); } }} className="bg-red-100 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-200 transition-colors flex items-center">
                                                SİL
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}