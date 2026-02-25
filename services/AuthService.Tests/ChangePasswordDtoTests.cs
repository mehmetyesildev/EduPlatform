using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;
using AuthService.Core.DTOs.Auth; 
using Xunit;

namespace AuthService.Tests
{
    public class ChangePasswordDtoTests
    {
        // 1. Sad Path: Şifre kurala uymadığında (6 karakterden kısa) patlamalı
        [Fact]
        public void NewPassword_ShorterThan6Chars_ReturnsValidationError()
        {
            var dto = new ChangePasswordDto 
            { 
                CurrentPassword = "OldPassword123!", 
                NewPassword = "123", 
                ConfirmNewPassword = "123" 
            };
            
            var context = new ValidationContext(dto);
            var results = new List<ValidationResult>();

            bool isValid = Validator.TryValidateObject(dto, context, results, true);

            // Beklenti: İşlem başarısız (False) olmalı
            Assert.False(isValid); 
        }

        [Fact]
        public void ValidPasswords_ReturnsSuccess()
        {
            var dto = new ChangePasswordDto
            {
                CurrentPassword = "OldPassword123!",
                NewPassword = "NewPassword123!",
                ConfirmNewPassword = "NewPassword123!"
            };

            var context = new ValidationContext(dto);
            var results = new List<ValidationResult>();

            bool isValid = Validator.TryValidateObject(dto, context, results, true);

            // Beklenti: İşlem başarılı (True) olmalı
            Assert.True(isValid);
        }
    }
}