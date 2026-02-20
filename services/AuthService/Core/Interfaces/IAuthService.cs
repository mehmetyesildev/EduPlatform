using AuthService.Core.DTOs;

namespace AuthService.Core.Interfaces;
// Kimlik doğrulama ve kullanıcı yönetimi için servis sözleşmesi (Contract).
public interface IAuthService
{
    // Kullanıcı kayıt ve rol atama
    Task<bool> RegisterAsync(RegisterDto registerDto);

    // Giriş yapma ve JWT Token alma
    Task<string?> LoginAsync(LoginDto loginDto);

    // Şifre değiştirme 
    Task<bool> ChangePasswordAsync(string userId, string currentPassword, string newPassword);
}