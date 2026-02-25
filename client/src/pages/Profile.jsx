import { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { changePasswordRequest } from '../api/auth';

export default function Profile() {
    const { user } = useContext(AuthContext);
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });

        // Frontend validation: Şifreler aynı mı?
        if (passwords.newPassword !== passwords.confirmPassword) {
            return setStatus({ type: 'error', message: 'Hata: Yeni şifreler eşleşmiyor!' });
        }

        // Frontend validation: Uzunluk kontrolü
        if (passwords.newPassword.length < 6) {
            return setStatus({ type: 'error', message: 'Hata: Yeni şifre en az 6 karakter olmalı.' });
        }

        setLoading(true);
        try {
            // C# AuthService'in beklediği DTO formatını (ConfirmNewPassword) tam olarak gönderiyoruz
            await changePasswordRequest({ 
                currentPassword: passwords.currentPassword, 
                newPassword: passwords.newPassword,
                confirmNewPassword: passwords.confirmPassword // 👈 GÜNCELLENEN KRİTİK YER!
            });
            
            setStatus({ type: 'success', message: 'Şifreniz başarıyla güncellendi.' });
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' }); 
        } catch (err) {
            // C# Identity'den gelen array (dizi) hatalarını string'e çevirip ekrana basıyoruz
            const errorData = err.response?.data;
            let errorMessage = 'Şifre güncellenemedi.';

            if (errorData?.Errors && Array.isArray(errorData.Errors)) {
                errorMessage = errorData.Errors.join(' | '); 
            } else if (errorData?.errors) {
                errorMessage = Object.values(errorData.errors).flat().join(' | ');
            } else if (errorData?.message) {
                errorMessage = errorData.message;
            } else if (typeof errorData === 'string') {
                 errorMessage = errorData;
            }

            setStatus({ type: 'error', message: `Hata: ${errorMessage}` });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto mt-10">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="mb-8 border-b border-slate-100 pb-6">
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Profil Bilgileri</h2>
                    <p className="text-sm text-slate-500 mt-2">
                        Sisteme <span className="font-bold text-blue-600">{user?.email}</span> adresiyle ve <span className="font-bold text-slate-700">{user?.role}</span> rolüyle giriş yaptınız.
                    </p>
                </div>

                <h3 className="text-lg font-bold text-slate-800 mb-4">Şifre Değiştir</h3>
                
                {/* Sonuç Mesajı */}
                {status.message && (
                    <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${status.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                        {status.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Mevcut Şifreniz</label>
                        <input 
                            type="password" 
                            required 
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-colors"
                            value={passwords.currentPassword} 
                            onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} 
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Yeni Şifre</label>
                            <input 
                                type="password" 
                                required 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-colors"
                                value={passwords.newPassword} 
                                onChange={e => setPasswords({...passwords, newPassword: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Yeni Şifre (Tekrar)</label>
                            <input 
                                type="password" 
                                required 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-colors"
                                value={passwords.confirmPassword} 
                                onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})} 
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading} 
                        className="w-full mt-4 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all disabled:bg-slate-300 uppercase tracking-wider text-sm"
                    >
                        {loading ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                    </button>
                </form>
            </div>
        </div>
    );
}