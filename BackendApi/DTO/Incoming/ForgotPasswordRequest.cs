using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class ForgotPasswordRequest
{
    [Required][EmailAddress]
    public string Email { get; set; } = string.Empty;
}
