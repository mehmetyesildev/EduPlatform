namespace AuthService.Core.Entities;

// Platform üzerindeki kullanıcı rollerini tanımlayan Enum yapısı.
// Tip güvenliği sağlar.
public enum UserRole
{
    Student = 1,
    Teacher = 2,
    //Gelecekte eklenebilecek yönetim paneli için ayrılmış rol
    Admin = 99 
}