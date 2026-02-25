import { useState, useEffect } from 'react';
import { getMyCourses, createCourse, deleteCourse, uploadVideo, publishCourse, getCourseDetails, deleteVideo, updateCourse } from '../api/course';

export default function TeacherDashboard() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Kurs Oluşturma ve Video Yükleme State'leri
    const [courseForm, setCourseForm] = useState({ Title: '', Description: '', Price: '' });
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [videoData, setVideoData] = useState({ Title: '', file: null });
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploading, setUploading] = useState(false);

    // KURS DÜZENLEME (Edit) State'leri
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({ _id: '', Title: '', Description: '', Price: '' });

    // VİDEO YÖNETİMİ State'leri
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCourse, setActiveCourse] = useState(null);
    const [modalVideos, setModalVideos] = useState([]);

    useEffect(() => { fetchCourses(); }, []);

    const fetchCourses = async () => {
        try {
            const data = await getMyCourses();
            setCourses(Array.isArray(data) ? data : data.data || []);
        } catch (err) {
            setError('Kurs listesi alınamadı.');
        } finally { setLoading(false); }
    };

    // --- KURS İŞLEMLERİ ---
    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            await createCourse(courseForm);
            setCourseForm({ Title: '', Description: '', Price: '' });
            fetchCourses();
            alert('Kurs taslağı başarıyla oluşturuldu!');
        } catch (err) {
            setError('Kurs oluşturma hatası.');
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm('Kursu VE içindeki tüm videoları silmek istediğinize emin misiniz?')) return;
        try {
            await deleteCourse(id);
            fetchCourses();
        } catch (err) {
            setError('Silme işlemi başarısız.');
        }
    };

    const handlePublish = async (id) => {
        if (!window.confirm('Kursu yayına almak istiyor musunuz? (Yayına alındıktan sonra öğrenciler satın alabilir)')) return;
        try {
            await publishCourse(id);
            fetchCourses();
            alert("Kurs başarıyla yayına alındı! 🚀");
        } catch (err) {
            alert("Yayına alma başarısız.");
        }
    };

    // --- DÜZENLEME (EDIT) İŞLEMLERİ ---
    const handleOpenEditModal = (course) => {
        setEditForm({ 
            _id: course._id, 
            Title: course.Title || course.title, 
            Description: course.Description || course.description, 
            Price: course.Price || course.price 
        });
        setIsEditModalOpen(true);
    };

    const handleUpdateCourse = async (e) => {
        e.preventDefault();
        try {
            await updateCourse(editForm._id, {
                Title: editForm.Title,
                Description: editForm.Description,
                Price: editForm.Price
            });
            alert('Kurs başarıyla güncellendi!');
            setIsEditModalOpen(false);
            fetchCourses();
        } catch (err) {
            alert('Kurs güncellenirken bir hata oluştu.');
        }
    };

    // --- VİDEO İŞLEMLERİ ---
    const handleManageVideos = async (course) => {
        setActiveCourse(course);
        setIsModalOpen(true);
        try {
            const res = await getCourseDetails(course._id);
            setModalVideos(res.data?.data?.videos || res.data?.videos || []);
        } catch (err) {
            alert("Videolar getirilemedi.");
        }
    };

    const handleDeleteVideo = async (videoId) => {
        if (!window.confirm('Bu videoyu silmek istediğinize emin misiniz?')) return;
        try {
            await deleteVideo(activeCourse._id, videoId);
            setModalVideos(modalVideos.filter(v => v._id !== videoId));
            alert("Video başarıyla silindi.");
        } catch (err) {
            alert("Video silinemedi.");
        }
    };

    const handleVideoUpload = async (e) => {
        e.preventDefault();
        if (!selectedCourseId || !videoData.Title || !videoData.file) return setError('Lütfen tüm alanları doldurun.');

        const MAX_FILE_SIZE = 500 * 1024 * 1024; 
        if (videoData.file.size > MAX_FILE_SIZE) return setError(`Dosya çok büyük! Maksimum 500MB.`);

        // SIRALAMA ÇOK ÖNEMLİ (Önce metin, sonra dosya)
        const formData = new FormData();
        formData.append('Title', videoData.Title); 
        formData.append('Duration', 0); 
        formData.append('video', videoData.file);

        setUploading(true);
        setUploadProgress(0);
        setError('');

        try {
            await uploadVideo(selectedCourseId, formData, (progress) => {
                setUploadProgress(progress);
            });
            alert('Video başarıyla yüklendi!');
            setVideoData({ Title: '', file: null });
            const fileInput = document.getElementById('videoFileInput');
            if (fileInput) fileInput.value = ''; 
            fetchCourses();
        } catch (err) {
            setError(err.response?.data?.message || "Video yükleme hatası.");
            setUploadProgress(0);
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-slate-400 animate-pulse uppercase">Veriler Yükleniyor...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm font-medium">{error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* SOL PANEL: Yeni Kurs Paketi */}
                <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Yeni Kurs Paketi</h2>
                    <form onSubmit={handleCreateCourse} className="space-y-4">
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500" placeholder="Kurs Başlığı" value={courseForm.Title} onChange={e => setCourseForm({...courseForm, Title: e.target.value})} required />
                        <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500" placeholder="Açıklama" rows="3" value={courseForm.Description} onChange={e => setCourseForm({...courseForm, Description: e.target.value})} required />
                        <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500" placeholder="Fiyat (TL)" value={courseForm.Price} onChange={e => setCourseForm({...courseForm, Price: e.target.value})} required />
                        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-100 uppercase text-xs">Taslağı Kaydet</button>
                    </form>
                </section>

                {/* SAĞ PANEL: İçerik Yükle */}
                <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">İçerik Yükle</h2>
                    <form onSubmit={handleVideoUpload} className="space-y-4">
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} required>
                            <option value="">Hedef Kursu Seçin</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.Title || c.title}</option>)}
                        </select>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm" placeholder="Bölüm Başlığı" value={videoData.Title} onChange={e => setVideoData({...videoData, Title: e.target.value})} required />
                        <input id="videoFileInput" type="file" accept="video/*" className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-50 file:text-blue-700 cursor-pointer hover:file:bg-blue-100" onChange={e => setVideoData({...videoData, file: e.target.files[0]})} required />
                        
                        <button disabled={uploading} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-black disabled:bg-slate-300 uppercase text-xs transition-all">
                            {uploading ? `Yükleniyor %${uploadProgress}` : 'Dosyayı Gönder'}
                        </button>
                        {uploading && (
                            <div className="mt-4"><div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden"><div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} /></div></div>
                        )}
                    </form>
                </section>
            </div>

            {/* ALT PANEL: Mevcut Eğitimlerim */}
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Mevcut Eğitimlerim</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {courses.length === 0 ? (
                        <p className="col-span-full text-center text-slate-400 py-10 italic">Henüz bir kurs paketi oluşturmadınız.</p>
                    ) : (
                        courses.map(course => (
                            <div key={course._id} className="group border border-slate-100 p-5 rounded-2xl hover:border-blue-200 hover:shadow-xl transition-all relative bg-white flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-slate-800 line-clamp-1">{course.Title || course.title}</h3>
                                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider ${course.IsPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {course.IsPublished ? 'Yayında' : 'Taslak'}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{course.Description || course.description}</p>
                                
                                <div className="mt-auto pt-6 flex flex-wrap gap-2 justify-between items-center">
                                    <span className="text-lg font-black text-blue-600">{course.Price || course.price} TL</span>
                                    
                                    <div className="flex gap-2 w-full mt-2">
                                        <button onClick={() => handleManageVideos(course)} className="flex-1 text-[11px] bg-slate-100 text-slate-700 py-2 rounded-lg font-bold hover:bg-slate-200 transition-colors">
                                            VİDEOLARI YÖNET
                                        </button>
                                        {!course.IsPublished && (
                                            <button onClick={() => handlePublish(course._id)} className="flex-1 text-[11px] bg-blue-50 text-blue-600 py-2 rounded-lg font-bold hover:bg-blue-100 transition-colors">
                                                YAYINA AL
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex gap-2 w-full mt-2">
                                        <button onClick={() => handleOpenEditModal(course)} className="flex-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 uppercase transition-colors">Kursu Düzenle</button>
                                        <button onClick={() => handleDeleteCourse(course._id)} className="flex-1 text-[10px] font-bold text-red-400 hover:text-red-600 uppercase transition-colors">Kursu Sil</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

            {/* KURS DÜZENLEME MODALI */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl">
                        <div className="flex justify-between items-center border-b pb-4 mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Kursu Düzenle</h3>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-red-500 text-2xl font-black">&times;</button>
                        </div>
                        <form onSubmit={handleUpdateCourse} className="space-y-4">
                            <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Kurs Başlığı" value={editForm.Title} onChange={e => setEditForm({...editForm, Title: e.target.value})} required />
                            <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Açıklama" rows="3" value={editForm.Description} onChange={e => setEditForm({...editForm, Description: e.target.value})} required />
                            <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="Fiyat (TL)" value={editForm.Price} onChange={e => setEditForm({...editForm, Price: e.target.value})} required />
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl uppercase text-xs">Değişiklikleri Kaydet</button>
                        </form>
                    </div>
                </div>
            )}

            {/* VİDEO YÖNETİM MODALI */}
            {isModalOpen && activeCourse && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[85vh] overflow-y-auto shadow-2xl">
                        <div className="flex justify-between items-center border-b pb-4 mb-6">
                            <h3 className="text-xl font-bold text-slate-800">{activeCourse.Title || activeCourse.title} - Videoları</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 text-2xl font-black">&times;</button>
                        </div>
                        
                        {modalVideos.length === 0 ? (
                            <p className="text-center text-slate-500 py-8 italic">Bu kursa henüz hiç video yüklememişsiniz.</p>
                        ) : (
                            <ul className="space-y-3">
                                {modalVideos.map((vid, idx) => (
                                    <li key={vid._id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100 gap-4">
                                        <span className="font-semibold text-slate-700 text-sm">{idx + 1}. {vid.Title}</span>
                                        <div className="flex gap-2">
                                            {/* İZLE BUTONU */}
                                            <a href={`http://localhost/api/courses${vid.VideoUrl}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none text-center text-xs bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-100 font-bold transition-colors">İZLE</a>
                                            <button onClick={() => handleDeleteVideo(vid._id)} className="text-xs bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 font-bold">SİL</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}