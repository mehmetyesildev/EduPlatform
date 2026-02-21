using AuthService.Core.Constants;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AuthService.Infrastructure.Persistence;

public static class DatabaseSeeder
{
    public static async Task SeedDatabaseAsync(this WebApplication app)
    {
        // Servisleri kullanabilmek için yeni bir scope açıyoruz
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;
        var logger = services.GetRequiredService<ILogger<Program>>();

        try
        {
            var context = services.GetRequiredService<AppDbContext>();

            // Uygulama başlarken bekleyen migration varsa otomatik uygula
            if (context.Database.IsRelational())
            {
                logger.LogInformation("Veritabanı migration'ları kontrol ediliyor...");
                await context.Database.MigrateAsync();
            }

            var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
            
            // Sistemde olması gereken varsayılan roller
            string[] roles = { RoleConstants.Teacher, RoleConstants.Student }; 

            foreach (var role in roles)
            {
                // Rol veritabanında yoksa oluştur
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                    logger.LogInformation("'{Role}' rolü eklendi.", role);
                }
            }
        }
        catch (Exception ex)
        {
            // Veritabanı bağlantısında sorun varsa hatayı yutma, fırlat. 
            // Böylece Docker servisi fail durumuna düşüp kendini yeniden başlatabilir.
            logger.LogCritical(ex, "Veritabanı tohumlama işlemi sırasında kritik hata!");
            throw; 
        }
    }
}