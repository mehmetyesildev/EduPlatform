namespace AuthService.Middlewares;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Gelen isteği dosyaya yazdır
        _logger.LogInformation("İstek: {Method} {Path}", context.Request.Method, context.Request.Path);

        try
        {
            await _next(context);
            
            // Yanıt kodunu dosyaya yazdır
            _logger.LogInformation("Yanıt: {Method} {Path} -> HTTP {StatusCode}", 
                context.Request.Method, context.Request.Path, context.Response.StatusCode);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Kritik Hata: {Method} {Path}", context.Request.Method, context.Request.Path);
            throw;
        }
    }
}