import { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function Layout() {
    const { user, logout } = useContext(AuthContext);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <h1 className="text-xl font-extrabold text-blue-600 tracking-tight">AkınRobotics Edu</h1>
                <div className="flex items-center gap-4">
                    <div className="text-sm text-right">
                        {/* Eğer userName "Kullanıcı" ise e-postayı göster, boş kalmasın */}
                        <p className="font-semibold text-slate-800">
                            {user?.userName !== "Kullanıcı" ? user?.userName : user?.email}
                        </p>
                        <p className="text-xs font-medium text-slate-500">{user?.role}</p>
                    </div>
                    <button 
                        onClick={logout} 
                        className="text-sm font-medium bg-red-50 text-red-600 px-4 py-2 rounded-md hover:bg-red-100 transition-colors"
                    >
                        Çıkış Yap
                    </button>
                </div>
            </nav>
            {/* Alt sayfalar (Dashboard vb.) bu Outlet içerisine render edilir */}
            <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                <Outlet />
            </main>
        </div>
    );
}