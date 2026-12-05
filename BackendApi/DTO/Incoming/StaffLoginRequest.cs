using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class StaffLoginRequest
{
    [Required][EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;

    /// <summary>Unique staff code sent to the applicant's customer email when their account was created.</summary>
    [Required]
    public string StaffCode { get; set; } = string.Empty;
}
