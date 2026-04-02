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
        // Senior Dokunuşu: Şifre sadece uzun değil, güvenli de olmalı.
        [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$", 
            ErrorMessage = "Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.")]
        public string Password { get; set; } = string.Empty;

        [Required(ErrorMessage = "Rol seçimi zorunludur.")]
        // Regex burada kalsın usta; hata mesajını Türkçe verdiğimiz için sorun olmaz.
        // Bu sayede Postman'dan "admin" yazıp gönderenleri de engellemiş olursun.
        [RegularExpression("^(Teacher|Student)$", ErrorMessage = "Lütfen geçerli bir rol seçiniz (Teacher veya Student).")]
        public string Role { get; set; } = string.Empty; 

        [Required(ErrorMessage = "Ad ve Soyad zorunludur.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Ad Soyad en az 3 karakter olmalıdır.")]
        public string FullName { get; set; } = string.Empty;
    }
}