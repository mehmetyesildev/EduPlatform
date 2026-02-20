using AuthService.Core.Entities;
using AuthService.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// VERİTABANI KONFİGÜRASYONU
// PostgreSQL veritabanını Dependency Injection konteynerine kaydediyoruz.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

//IDENTITY (KİMLİK YÖNETİMİ) KURULUMU
// Kullanıcı ve Rol yönetimini Identity'ye devrediyoruz.
builder.Services.AddIdentity<User, IdentityRole>(options => {
    //Kolay test edilebilmesi için şifre karmaşıklık kurallarını esnetiyoruz.
    options.Password.RequireDigit = false; 
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
.AddEntityFrameworkStores<AppDbContext>() // Verileri AppDbContext üzerinden PostgreSQL'e yazar.
.AddDefaultTokenProviders();

// API denetleyicilerini (Controllers) sisteme dahil ediyoruz.
builder.Services.AddControllers();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();


// Geliştirme ortamında Swagger arayüzünü aktif ediyoruz.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Kimlik Doğrulama ve Yetkilendirme  middleware'lerini aktif ediyoruz.
// Sıralama önemlidir: Önce Authentication, sonra Authorization çalışmalıdır.
app.UseAuthentication(); 
app.UseAuthorization();

// Controller rotalarını (API endpoint'lerini) haritalıyoruz.
app.MapControllers();

// Uygulamayı başlatıyoruz.
app.Run();