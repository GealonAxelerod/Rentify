using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming
{
    public class LoginRequest
    {
        // Accepts either email address or username.
        [Required]
        public string Email { get; set; } = string.Empty;
        [Required]
        public string Password { get; set; } = string.Empty;
    }
}