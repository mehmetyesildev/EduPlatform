using Serilog;

var builder = WebApplication.CreateBuilder(args);
// Kestrel sunucu sınırlarını 500 MB'a çekiyoruz
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 524288000; // 500 MB (byte cinsinden)
});

// 1. Serilog Kurulumu (Fiziksel Dosyaya Loglama - Temiz İsimlendirme)
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.File("Logs/gateway-log.txt", rollingInterval: RollingInterval.Day)
    .CreateLogger();

builder.Host.UseSerilog();

// 2. YARP Servisini Ekle
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

// 3. Merkezi CORS Yönetimi (Double CORS Fesadı Önlendi)
builder.Services.AddCors(options =>
{
    options.AddPolicy("GatewayCors", policy =>
    {
        policy.WithOrigins("http://localhost", "http://localhost:3000", "http://127.0.0.1")
        .AllowAnyMethod()
        .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseCors("GatewayCors");

// Serilog Request Logging (Gelen tüm trafik dosyaya yazılır)
app.UseSerilogRequestLogging();

// 3. Health Check (Konteynerin yaşayıp yaşamadığını kontrol eden nabız)
app.MapGet("/api/health", () => Results.Ok(new { Status = "YARP Gateway is running", Time = System.DateTime.UtcNow }));

// 4. YARP Middleware'ini başlat
app.MapReverseProxy();

app.Run();