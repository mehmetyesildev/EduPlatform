namespace AuthService.Core.Interfaces;

using AuthService.Core.Entities;

// JWT üretim süreçlerini standartlaştıran arayüz
public interface ITokenService
{
    string GenerateToken(User user, IList<string> roles);
}