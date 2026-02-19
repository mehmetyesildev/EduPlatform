using System.ComponentModel.DataAnnotations;

namespace AuthService.Core.Entities;

public class User
{
    [Key] // Birincil anahtar
    public int Id { get; set; }

    [Required, MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required] // Şifre boş geçilemez ve hashlenmiş olarak tutulur
    public string PasswordHash { get; set; } = string.Empty;

    // Enum kullanarak tip güvenliği sağlıyoruz
    public UserRole Role { get; set; }

    // Kayıt tarihini UTC formatında tutmak global standarttır
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}