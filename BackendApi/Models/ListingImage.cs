namespace Rentify_Project_api.Models;

public class ListingImage
{
    public int ImageId { get; set; }
    public int ListingId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }

    // Navigation properties
    public Listing Listing { get; set; } = null!;
}
