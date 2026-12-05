using Rentify_Project_api.Models;

namespace Rentify_Project_api.DTO.Incoming;

public class CreateListingRequest
{
    public int? CategoryId { get; set; }
    public int OwnerUserId { get; set; }
    public string? PropertyType { get; set; }
    public decimal DailyRate { get; set; }
    public string? Type { get; set; }
    public string Status { get; set; } = "Pending";
}
