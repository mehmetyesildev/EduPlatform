import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';

export default function Dashboard() {
    const { user } = useContext(AuthContext);

    // .NET backend'inden gelen rol isimlerine tam uyumlu yönlendirme
    if (user?.role === 'Öğretmen') {
        return <TeacherDashboard />;
    }

    if (user?.role === 'Öğrenci') {
        return <StudentDashboard />;
    }
    return (
        <div className="flex items-center justify-center h-64 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-center">
                <h3 className="text-lg font-bold text-red-700">Yetkisiz Erişim</h3>
                <p className="text-red-600 mt-2">Kullanıcı rolünüz doğrulanamadı. Sistemdeki rolünüz: {user?.role || 'Bilinmiyor'}</p>
            </div>
        </div>
    );
}