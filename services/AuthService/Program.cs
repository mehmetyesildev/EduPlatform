using AuthService.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Veritabanı Bağlantısı (PostgreSQL Ayarımız)
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. Controller Desteği 
builder.Services.AddControllers();

// 3. Swagger API Dökümantasyonu 
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// 4. Geliştirme Ortamı Ayarları (Swagger'ı göster)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection(); // Docker'da port karmaşası yapmaması için şimdilik kapalı tutmak best-practice'tir.

app.MapControllers(); // Controller rotalarını aktif et

app.Run(); // Uygulamayı ayağa kaldır