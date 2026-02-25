import { useContext } from 'react';
import { Outlet, Link } from 'react-router-dom'; // DİKKAT: Link import edildi
import { AuthContext } from '../contexts/AuthContext';

export default function Layout() {
    const { user, logout } = useContext(AuthContext);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <Link to="/" className="text-xl font-extrabold text-blue-600 tracking-tight hover:opacity-80 transition-opacity">
                    AkınRobotics Edu
                </Link>
                <div className="flex items-center gap-5">
                    <div className="text-sm text-right hidden sm:block">
                        {/* Eğer userName "Kullanıcı" ise e-postayı göster, boş kalmasın */}
                        <p className="font-semibold text-slate-800">
                            {user?.userName !== "Kullanıcı" ? user?.userName : user?.email}
                        </p>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-0.5">{user?.role}</p>
                    </div>
                    
                    {/* Butonları kullanıcı bilgisinden ince bir çizgiyle ayırıyoruz (Senior UI dokunuşu) */}
                    <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
                        <Link 
                            to="/profile" 
                            className="flex items-center gap-2 text-sm font-medium bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors"
                        >
                            <span>⚙️</span> Profil
                        </Link>
                        
                        <button 
                            onClick={logout} 
                            className="text-sm font-medium bg-red-50 text-red-600 px-4 py-2 rounded-md hover:bg-red-100 hover:text-red-700 transition-colors"
                        >
                            Çıkış Yap
                        </button>
                    </div>
                </div>
            </nav>
            {/* Alt sayfalar (Dashboard vb.) bu Outlet içerisine render edilir */}
            <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                <Outlet />
            </main>
        </div>
    );
}