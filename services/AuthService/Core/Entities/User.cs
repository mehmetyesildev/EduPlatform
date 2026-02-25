using Microsoft.AspNetCore.Identity;

namespace AuthService.Core.Entities;

// ASP.NET Core IdentityUser sınıfından miras alan özel kullanıcı sınıfımız.
// Standart kimlik bilgilerine (Username, PasswordHash vb.) ek olarak platforma özel alanlar içerir.
public class User : IdentityUser
{
    // Kullanıcının kayıt olduğu tarih ve saat bilgisi (UTC formatında).
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string FullName { get; set; } = string.Empty;
}