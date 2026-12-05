using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class ResetPasswordRequest
{
    [Required][EmailAddress]
    public string Email { get; set; } = string.Empty;

    /// <summary>The verified 6-digit OTP from step 2.</summary>
    [Required][StringLength(6, MinimumLength = 6)]
    public string Code { get; set; } = string.Empty;

    [Required][MinLength(6)]
    public string NewPassword { get; set; } = string.Empty;

    [Required]
    [Compare("NewPassword", ErrorMessage = "Passwords do not match.")]
    public string ConfirmPassword { get; set; } = string.Empty;
}
