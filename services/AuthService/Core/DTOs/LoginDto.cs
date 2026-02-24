using System.ComponentModel.DataAnnotations;

namespace AuthService.Core.DTOs
{
    /// Kullanıcı giriş işlemi için veri transfer nesnesi (Kullanıcı Adı veya Email destekli)
    public class LoginDto
    {
        [Required(ErrorMessage = "Kullanıcı adı veya e-posta adresi zorunludur.")]
        public string Identifier { get; set; } = string.Empty;

        [Required(ErrorMessage = "Şifre zorunludur.")]
        public string Password { get; set; } = string.Empty;
    }
}