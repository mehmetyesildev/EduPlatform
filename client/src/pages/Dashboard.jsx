import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function Dashboard() {
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            if (user.role === 'Öğretmen') navigate('/teacher', { replace: true });
            else if (user.role === 'Öğrenci') navigate('/student', { replace: true });
        }
    }, [user, loading, navigate]);

    if (loading) return <div className="p-10 text-center font-bold text-slate-400">Yükleniyor...</div>;

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
            <div className="p-8 bg-white shadow-xl rounded-2xl border border-gray-100 text-center">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter italic">EduPlatform</h3>
                <p className="text-slate-500 mt-2 font-medium">Yönlendiriliyorsunuz, lütfen bekleyin...</p>
                
                {!user && (
                    <div className="mt-4 p-3 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-200">
                        Oturum açmanız gerekiyor. <button onClick={() => navigate('/login')} className="underline">Giriş Yap</button>
                    </div>
                )}
            </div>
        </div>
    );
}