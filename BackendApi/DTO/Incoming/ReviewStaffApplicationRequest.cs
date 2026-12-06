using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class ReviewStaffApplicationRequest
{
    /// <summary>approved or rejected (case-insensitive; service normalizes to lowercase)</summary>
    [Required]
    [RegularExpression("^(?i)(approved|rejected)$", ErrorMessage = "Decision must be 'approved' or 'rejected'.")]
    public string Decision { get; set; } = string.Empty;

    /// <summary>UserId of the admin performing the review.</summary>
    [Required]
    public int AdminUserId { get; set; }

    public string? Notes { get; set; }
}
