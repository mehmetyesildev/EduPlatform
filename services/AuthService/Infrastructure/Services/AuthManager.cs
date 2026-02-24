
using AuthService.Core.DTOs;
using AuthService.Core.DTOs.Auth;
using AuthService.Core.Entities;
using AuthService.Core.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace AuthService.Services
{
    public class AuthManager : IAuthService
    {
        private readonly ITokenService _tokenService;
        private readonly UserManager<User> _userManager;
        private readonly SignInManager<User> _signInManager;

        public AuthManager(UserManager<User> userManager, SignInManager<User> signInManager,ITokenService tokenService)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _tokenService=tokenService;
        }

        public async Task<bool> RegisterAsync(RegisterDto registerDto)
        {
            var user = new User 
            { 
                UserName = registerDto.UserName, 
                Email = registerDto.Email,
                CreatedAt = DateTime.UtcNow 
            };

            // Kullanıcı kaydı ve şifre hashleme Identity tarafından yönetilir.
            var result = await _userManager.CreateAsync(user, registerDto.Password);
            
            if (result.Succeeded)
            {
                // Kayıt sırasında belirtilen rolün (Öğretmen/Öğrenci) atanması.
                await _userManager.AddToRoleAsync(user, registerDto.Role);
                return true;
            }
            return false;
        }

       public async Task<string?> LoginAsync(LoginDto loginDto)
        {
            User? user = null;

            // Giriş yöntemine göre (Email veya Username) kullanıcıyı buluyoruz
            if (loginDto.Identifier.Contains("@"))
            {
                user = await _userManager.FindByEmailAsync(loginDto.Identifier);
            }
            else
            {
                user = await _userManager.FindByNameAsync(loginDto.Identifier);
            }

            if (user == null) return null;

            // Identity şifre doğrulama mekanizması
            var result = await _signInManager.CheckPasswordSignInAsync(user, loginDto.Password, false);
            
            if (result.Succeeded)
            {
                var roles = await _userManager.GetRolesAsync(user);
                return _tokenService.GenerateToken(user, roles);
            }

            return null;
        }

        public async Task<bool> ChangePasswordAsync(string userId, ChangePasswordDto dto)
        {
            // Veritabanından kullanıcıyı doğrula
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return false;

            // Identity'nin güvenli metodunu kullanarak şifre değişimi
            var result = await _userManager.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
            
            // İşlem başarılıysa true, eski şifre yanlış false dön
            return result.Succeeded;
        }
    }
}