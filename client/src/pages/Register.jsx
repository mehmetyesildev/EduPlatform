import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerRequest } from '../api/auth';

export default function Register() {
    const [formData, setFormData] = useState({
        userName: '', email: '', password: '', confirmNewPassword: '', role: 'Öğrenci'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmNewPassword) {
            return setError('Şifreler birbiriyle eşleşmiyor.');
        }

        setLoading(true);
        try {
            const { confirmNewPassword, ...apiData } = formData;
            await registerRequest(apiData);
            navigate('/login', { state: { message: 'Kayıt başarılı. Lütfen giriş yapın.' } });
        } catch (err) {
            // SENIOR DOKUNUŞU: C# Backend'den gelen her türlü hatayı yakalayan zırh
            const data = err.response?.data;
            if (typeof data === 'string') {
                setError(data); // Backend direkt "Kullanıcı var" yazısı yolladıysa
            } else if (data?.message) {
                setError(data.message); // Backend { message: "Kullanıcı var" } yolladıysa
            } else if (data?.errors) {
                // Backend .NET Validation yolladıysa (Hataları birleştirip gösterir)
                setError(Object.values(data.errors).flat().join(' '));
            } else {
                setError('Kayıt işlemi başarısız oldu. Bilgileri kontrol edin.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-50 py-10">
            <div className="w-full max-w-md p-8 bg-white shadow-md border border-gray-100 rounded-lg">
                <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">Yeni Hesap Oluştur</h2>
                
                {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded">{error}</div>}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Adı</label>
                        <input type="text" name="userName" required className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
                        <input type="email" name="email" required className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
                        <input type="password" name="password" required minLength="6" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Şifre Tekrar</label>
                        <input type="password" name="confirmNewPassword" required className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hesap Türü (Rol)</label>
                        <select name="role" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white" onChange={handleChange}>
                            <option value="Öğrenci">Öğrenci</option>
                            <option value="Öğretmen">Öğretmen</option>
                        </select>
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-medium p-2 rounded hover:bg-blue-700 disabled:opacity-50 transition-colors mt-2">
                        {loading ? 'Kayıt Olunuyor...' : 'Kayıt Ol'}
                    </button>
                </form>

                <p className="mt-4 text-center text-sm text-gray-600">
                    Zaten bir hesabınız var mı? <Link to="/login" className="text-blue-600 hover:underline">Giriş Yap</Link>
                </p>
            </div>
        </div>
    );
}