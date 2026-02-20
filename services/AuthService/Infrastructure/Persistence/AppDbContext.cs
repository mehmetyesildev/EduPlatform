using AuthService.Core.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AuthService.Infrastructure.Persistence;


// Entity Framework Core ve Identity altyapısını birleştiren veritabanı bağlam sınıfı.
// Bu sınıf sayesinde User tablosu ve Identity'nin güvenlik tabloları yönetilir.
public class AppDbContext : IdentityDbContext<User>
{
    // Constructor üzerinden DbContext ayarlarını (PostgreSQL) alıyoruz.
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    /// Veritabanı tabloları oluşturulurken çalışan konfigürasyon metodu.
     protected override void OnModelCreating(ModelBuilder builder)
    {
        // Identity'nin iç tablo şemalarının (AspNetUsers, AspNetRoles vb.) 
        // doğru şekilde oluşması için base metodun çağrılması zorunludur.
        base.OnModelCreating(builder);
    }
}