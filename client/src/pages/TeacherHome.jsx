import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyCourses, createCourse, deleteCourse, updateCourse } from '../api/course';

export default function TeacherHome() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [courseForm, setCourseForm] = useState({ Title: '', Description: '', Price: '' });
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({ _id: '', Title: '', Description: '', Price: '' });

    useEffect(() => { fetchCourses(); }, []);

    const fetchCourses = async () => {
        try {
            const data = await getMyCourses();
            setCourses(Array.isArray(data) ? data : data.data || []);
        } catch (err) { alert("Liste alınamadı"); } finally { setLoading(false); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        await createCourse(courseForm);
        setCourseForm({ Title: '', Description: '', Price: '' });
        fetchCourses();
        alert('Kurs başarıyla oluşturuldu! Şimdi videoları yükleyebilirsiniz.');
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        await updateCourse(editForm._id, editForm);
        setIsEditModalOpen(false);
        fetchCourses();
    };

    if (loading) return <div className="p-10 text-center font-bold text-slate-400">Yükleniyor...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Kurs Yükleme (Oluşturma) Bölümü */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Yeni Kurs Oluştur</h2>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input className="p-3 bg-slate-50 border rounded-lg focus:outline-blue-500" placeholder="Kurs Başlığı" value={courseForm.Title} onChange={e => setCourseForm({...courseForm, Title: e.target.value})} required />
                    <input className="p-3 bg-slate-50 border rounded-lg focus:outline-blue-500" placeholder="Açıklama" value={courseForm.Description} onChange={e => setCourseForm({...courseForm, Description: e.target.value})} required />
                    <input type="number" className="p-3 bg-slate-50 border rounded-lg focus:outline-blue-500" placeholder="Fiyat (TL)" value={courseForm.Price} onChange={e => setCourseForm({...courseForm, Price: e.target.value})} required />
                    <button className="bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors">KURS OLUŞTUR</button>
                </form>
            </section>

            {/* Mevcut Kurslarım Listesi */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Mevcut Kurslarım</h2>
                {courses.length === 0 ? <p className="text-slate-500 italic">Henüz kursunuz yok.</p> : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {courses.map(course => (
                            <div key={course._id} className="border border-slate-200 p-5 rounded-xl bg-slate-50 flex flex-col hover:shadow-md transition-shadow">
                                <div className="flex justify-between mb-2">
                                    <h3 className="font-bold text-slate-800 line-clamp-1">{course.Title || course.title}</h3>
                                    <span className={`text-[10px] px-2 py-1 rounded font-bold ${course.IsPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {course.IsPublished ? 'YAYINDA' : 'TASLAK'}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mb-4 line-clamp-2">{course.Description || course.description}</p>
                                
                                <div className="text-lg font-black text-blue-600 mb-4">
                                    {course.Price || course.price} TL
                                </div>
                                
                                <div className="mt-auto space-y-2">
                                    <button onClick={() => navigate(`/teacher/course/${course._id}`)} className="w-full bg-slate-800 text-white py-2 rounded font-bold text-xs hover:bg-slate-900 transition-colors">
                                        VİDEO YÜKLE / YÖNET
                                    </button>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setEditForm({_id: course._id, Title: course.Title, Description: course.Description, Price: course.Price}); setIsEditModalOpen(true); }} className="flex-1 text-[11px] font-bold text-slate-600 bg-white border border-slate-200 py-1 rounded hover:bg-slate-100 transition-colors">DÜZENLE</button>
                                        <button onClick={async () => { if(window.confirm('Kurs silinsin mi?')) { await deleteCourse(course._id); fetchCourses(); } }} className="flex-1 text-[11px] font-bold text-red-500 bg-white border border-red-100 py-1 rounded hover:bg-red-50 transition-colors">SİL</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* KURS DÜZENLEME MODALI (Etiketli/Labelli Hali) */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
                        <h3 className="text-xl font-black text-slate-800 mb-6 border-b pb-3">Kursu Düzenle</h3>
                        
                        <form onSubmit={handleUpdate} className="space-y-5">
                            {/* 1. BAŞLIK */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                    Kurs Başlığı
                                </label>
                                <input 
                                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                                    value={editForm.Title} 
                                    onChange={e => setEditForm({...editForm, Title: e.target.value})} 
                                    required 
                                />
                            </div>

                            {/* 2. AÇIKLAMA */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                    Kurs Açıklaması
                                </label>
                                <textarea 
                                    rows="3"
                                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                                    value={editForm.Description} 
                                    onChange={e => setEditForm({...editForm, Description: e.target.value})} 
                                    required 
                                />
                            </div>

                            {/* 3. FİYAT */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                    Fiyat (TL)
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                                    value={editForm.Price} 
                                    onChange={e => setEditForm({...editForm, Price: e.target.value})} 
                                    required 
                                />
                            </div>

                            {/* BUTONLAR */}
                            <div className="flex gap-3 pt-4 border-t mt-4">
                                <button 
                                    type="button" 
                                    onClick={() => setIsEditModalOpen(false)} 
                                    className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-lg font-bold hover:bg-slate-200 transition-colors"
                                >
                                    İPTAL
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
                                >
                                    DEĞİŞİKLİKLERİ KAYDET
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}