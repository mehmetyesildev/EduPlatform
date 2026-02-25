using System.ComponentModel.DataAnnotations;

namespace AuthService.Core.DTOs
{
    
    // Kullanıcı kayıt işlemi için veri transfer nesnesi.
    public class RegisterDto
    {
        [Required(ErrorMessage = "Kullanıcı adı zorunludur.")]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3-50 karakter arasında olmalıdır.")]
        public string UserName { get; set; } = string.Empty;

        [Required(ErrorMessage = "E-posta adresi zorunludur.")]
        [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi giriniz.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Şifre zorunludur.")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır.")]
        public string Password { get; set; } = string.Empty;

        // Rol doğrulaması Controller/Service katmanında RoleConstants kullanılarak yapılacaktır.
        [Required(ErrorMessage = "Rol seçimi zorunludur.")]
        public string Role { get; set; } = string.Empty; 

        [Required(ErrorMessage = "Ad ve Soyad zorunludur.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Ad Soyad en az 3 karakter olmalıdır.")]
        public string FullName { get; set; } = string.Empty;
    }
}