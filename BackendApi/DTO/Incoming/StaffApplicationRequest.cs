using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

public class StaffApplicationRequest
{
    [Required]
    public int UserId { get; set; }

    [Required]
    public int ListingId { get; set; }

    [Required]
    public string Type { get; set; } = string.Empty;
}
