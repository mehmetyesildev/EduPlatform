using AuthService.Core.DTOs;
using AuthService.Core.DTOs.Auth;

namespace AuthService.Core.Interfaces;

// Kimlik doğrulama ve kullanıcı yönetimi için servis sözleşmesi (Contract).
public interface IAuthService
{
    // Kullanıcı kayıt ve rol atama
    Task<(bool IsSuccess, string[] Errors)> RegisterAsync(RegisterDto registerDto);

    // Giriş yapma ve JWT Token alma
    Task<string?> LoginAsync(LoginDto loginDto);

    // Şifre değiştirme (DTO üzerinden güvenli ve temiz veri aktarımı)
    Task<bool> ChangePasswordAsync(string userId, ChangePasswordDto dto);
}