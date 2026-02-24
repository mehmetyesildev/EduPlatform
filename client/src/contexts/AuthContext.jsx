import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                
                // exp kontrolü ile token süresini doğrula
                if (decoded.exp * 1000 > Date.now()) {
                    setUser({
                        id: decoded.sub || decoded.nameid,
                        // .NET Identity claim isimlerini standart field'lara eşle
                        role: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded.role,
                        email: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || decoded.email
                    });
                } else {
                    localStorage.removeItem('token');
                }
            } catch (error) {
                // Bozuk token durumunda storage temizliği
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = (token) => {
        try {
            localStorage.setItem('token', token);
            const decoded = jwtDecode(token);
            setUser({
                id: decoded.sub || decoded.nameid,
                role: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded.role,
                email: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || decoded.email
            });
        } catch (error) {
            console.error("Login hatası:", error);
            logout();
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};