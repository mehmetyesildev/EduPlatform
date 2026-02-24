import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Backend'den gelen karmaşık token verisini kendi kullanacağımız objeye çeviriyoruz
    const mapUser = (decoded) => {
        return {
            id: decoded.sub || decoded.nameid,
            // .NET'in uzun claim isimlerini eşleştiriyoruz
            userName: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || decoded.unique_name || "Kullanıcı",
            role: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded.role,
            email: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || decoded.email
        };
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                
                // Token süresi dolmuş mu?
                if (decoded.exp * 1000 > Date.now()) {
                    setUser(mapUser(decoded)); 
                } else {
                    localStorage.removeItem('token');
                }
            } catch (error) {
                // Token bozuksa (manuel kurcalanmışsa) temizle
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = (token) => {
        try {
            localStorage.setItem('token', token);
            const decoded = jwtDecode(token);
            setUser(mapUser(decoded));
        } catch (error) {
            console.error("Login parse hatası:", error);
            logout();
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {/* Auth kontrolü bitmeden sayfayı render etmiyoruz (ekran titremesin diye) */}
            {!loading && children}
        </AuthContext.Provider>
    );
};