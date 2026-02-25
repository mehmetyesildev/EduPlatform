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

        public AuthManager(UserManager<User> userManager, SignInManager<User> signInManager, ITokenService tokenService)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _tokenService = tokenService;
        }

        public async Task<(bool IsSuccess, string[] Errors)> RegisterAsync(RegisterDto registerDto)
        {
            var user = new User 
            { 
                UserName = registerDto.UserName, 
                Email = registerDto.Email,
                CreatedAt = DateTime.UtcNow,
                FullName=registerDto.FullName 
            };

            // Identity konfigürasyonundaki kurallara göre (şifre zorunlulukları vb.) kaydı dener
            var result = await _userManager.CreateAsync(user, registerDto.Password);
            
            if (result.Succeeded)
            {
                // Varsayılan rol ataması
                await _userManager.AddToRoleAsync(user, registerDto.Role);
                return (true, Array.Empty<string>());
            }
            
            // Başarısızsa validation hatalarını toplayıp UI'a iletilmek üzere geri dön
            var errors = result.Errors.Select(e => e.Description).ToArray();
            return (false, errors);
        }

        public async Task<string?> LoginAsync(LoginDto loginDto)
        {
            User? user = null;

            // Gelen verinin email mi yoksa kullanıcı adı mı olduğunu ayrıştır
            if (loginDto.Identifier.Contains("@"))
            {
                user = await _userManager.FindByEmailAsync(loginDto.Identifier);
            }
            else
            {
                user = await _userManager.FindByNameAsync(loginDto.Identifier);
            }

            if (user == null) return null;

            // lockoutOnFailure parametresi false geçildi. İleride brute-force koruması için true yapılabilir.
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
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return false;

            // Eski şifre kontrolü ve yeni şifre ataması Identity tarafından tek metotta hallediliyor
            var result = await _userManager.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
            return result.Succeeded;
        }
    }
}