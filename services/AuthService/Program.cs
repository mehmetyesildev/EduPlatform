using System.Text;
using AuthService.Core.Entities;
using AuthService.Core.Interfaces;
using AuthService.Infrastructure.Persistence;
using AuthService.Infrastructure.Services;
using AuthService.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// VERİTABANI KONFİGÜRASYONU
// PostgreSQL veritabanını Dependency Injection konteynerine kaydediyoruz.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
// İş mantığı servislerimizi .NET'in hizmet havuzuna ekliyoruz.
builder.Services.AddScoped<ITokenService, TokenManager>();
builder.Services.AddScoped<IAuthService,AuthManager>();

//IDENTITY (KİMLİK YÖNETİMİ) KURULUMU
// Kullanıcı ve Rol yönetimini Identity'ye devrediyoruz.
builder.Services.AddIdentity<User, IdentityRole>(options => {
    //Kolay test edilebilmesi için şifre karmaşıklık kurallarını esnetiyoruz.
    options.User.RequireUniqueEmail = true;
    options.Password.RequireDigit = false; 
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
.AddEntityFrameworkStores<AppDbContext>() // Verileri AppDbContext üzerinden PostgreSQL'e yazar.
.AddDefaultTokenProviders();
// 2. JWT KİMLİK DOĞRULAMA AYARLARI
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
    };
});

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