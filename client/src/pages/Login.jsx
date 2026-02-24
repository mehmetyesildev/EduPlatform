import { useState, useContext } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { loginRequest } from '../api/auth';

export default function Login() {
    // SENIOR DOKUNUŞU: Email yerine identifier kullanıyoruz
    const [identifier, setIdentifier] = useState(''); 
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    
    // Mesajı yakala
    const location = useLocation();
    const successMessage = location.state?.message;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await loginRequest({ identifier, password });
            login(data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Giriş işlemi başarısız. Lütfen bilgilerinizi kontrol edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-50">
            <div className="w-full max-w-md p-8 bg-white shadow-md border border-gray-100 rounded-lg">
                <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">EduPlatform Giriş</h2>
                
                {successMessage && <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded border border-green-200">{successMessage}</div>}
                {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded border border-red-200">{error}</div>}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Adı veya E-posta</label>
                        <input type="text" required placeholder="Kullanıcı adı veya e-posta" className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
                        <input type="password" required className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-medium p-2 rounded hover:bg-blue-700 disabled:opacity-50 transition-colors">
                        {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>

                <p className="mt-4 text-center text-sm text-gray-600">
                    Hesabınız yok mu? <Link to="/register" className="text-blue-600 hover:underline">Kayıt Ol</Link>
                </p>
            </div>
        </div>
    );
}