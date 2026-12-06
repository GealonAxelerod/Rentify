using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/listings/{id}/approvals. The reviewer is taken from the
/// caller's token (sub claim) and ReviewedAt from the server clock — a caller
/// can no longer write ReviewerUserId or backdate the review.
/// </summary>
public class CreateApprovalRequest
{
    [Required]
    [StringLength(50)]
    public string Decision { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Notes { get; set; }
}
