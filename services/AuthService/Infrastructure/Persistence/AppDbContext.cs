using AuthService.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace AuthService.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    // IoC Container'dan (Dependency Injection) ayarları almak için constructor
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // Veritabanındaki tablomuz
    public DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // İş kuralları (Business Rules) veritabanı seviyesinde de korunmalı:
        // Aynı kullanıcı adıyla birden fazla kayıt oluşturulmasını engelliyoruz.
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();
    }
}