using System.ComponentModel.DataAnnotations;

namespace AuthService.Core.DTOs.Auth
{
    // Kullanıcı şifre değiştirme işlemi için veri transfer nesnesi.
    // (Güvenlik gereği UserId bu nesneye eklenmemiştir, Token'dan okunacaktır).
    public class ChangePasswordDto
    {
        [Required(ErrorMessage = "Mevcut şifre zorunludur.")]
        public string CurrentPassword { get; set; } = string.Empty;

        [Required(ErrorMessage = "Yeni şifre zorunludur.")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "Yeni şifre en az 6 karakter olmalıdır.")]
        public string NewPassword { get; set; } = string.Empty;
        [Required(ErrorMessage = "Yeni şifre tekrarı zorunludur.")]
        [Compare("NewPassword", ErrorMessage = "Yeni şifreler birbiriyle eşleşmiyor.")]
        public string ConfirmNewPassword { get; set; } = string.Empty;
    }
}