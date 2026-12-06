using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/staff/assignments. ActiveAt comes from the server clock
/// when the assignment is active — a caller can no longer backdate it or
/// inject the primary key.
/// </summary>
public class CreateStaffAssignmentRequest
{
    [Required]
    public int UserId { get; set; }

    [Required]
    public int ListingId { get; set; }

    public bool Active { get; set; }
}
