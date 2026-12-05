using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class ReviewStaffApplicationRequest
{
    /// <summary>Approved or Rejected</summary>
    [Required]
    [RegularExpression("^(Approved|Rejected)$", ErrorMessage = "Decision must be 'Approved' or 'Rejected'.")]
    public string Decision { get; set; } = string.Empty;

    /// <summary>UserId of the admin performing the review.</summary>
    [Required]
    public int AdminUserId { get; set; }

    public string? Notes { get; set; }
}
