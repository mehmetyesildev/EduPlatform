using System.Security.Claims;
using AuthService.Core.DTOs;
using AuthService.Core.DTOs.Auth;
using AuthService.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        
        if (result.IsSuccess)
        {
            return Ok(new { Message = "Kayıt başarılı." });
        }

        // Başarısızlık durumunda Identity hatalarını Frontend'in yakalayacağı formata (Errors) çevirerek dön
        return BadRequest(new { Errors = result.Errors });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var token = await _authService.LoginAsync(dto);
        return token != null ? Ok(new { Token = token }) 
                             : Unauthorized(new { Message = "Hatalı giriş." });
    }

    [Authorize] // Sadece geçerli bir JWT Token'a sahip kullanıcılar erişebilir
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        // JWT Token içerisine gömdüğümüz kullanıcı ID'sini (Subject/NameIdentifier) güvenli şekilde çekiyoruz
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        
        if (string.IsNullOrEmpty(userId)) 
            return Unauthorized(new { Message = "Geçersiz token veya oturum." });

        var result = await _authService.ChangePasswordAsync(userId, dto);
        
        if (!result) 
            return BadRequest(new { Message = "Şifre değiştirme başarısız. Mevcut şifrenizin doğruluğundan emin olun." });

        return Ok(new { Message = "Şifreniz başarıyla güncellenmiştir." });
    }
}