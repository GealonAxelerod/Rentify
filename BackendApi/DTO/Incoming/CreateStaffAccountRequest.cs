using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class CreateStaffAccountRequest
{
    /// <summary>The UserId of the customer whose application was approved.</summary>
    [Required]
    public int ApprovedUserId { get; set; }

    /// <summary>The ApplicationId that was approved.</summary>
    [Required]
    public int ApplicationId { get; set; }

    /// <summary>Dedicated staff email (can differ from customer email).</summary>
    [Required]
    [EmailAddress]
    public string StaffEmail { get; set; } = string.Empty;

    /// <summary>Temporary password for the new staff account.</summary>
    [Required]
    [MinLength(8)]
    public string TemporaryPassword { get; set; } = string.Empty;
}
