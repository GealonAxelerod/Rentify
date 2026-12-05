using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ListingsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ListingsController(AppDbContext context) => _context = context;

    /// <summary>Get all listings.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var listings = await _context.Listings
            .Include(l => l.Category)
            .Include(l => l.Owner)
            .ToListAsync();
        return Ok(listings);
    }

    /// <summary>Get a listing by ID.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var listing = await _context.Listings
            .Include(l => l.Category)
            .Include(l => l.Owner)
            .Include(l => l.Images)
            .Include(l => l.Approvals)
            .FirstOrDefaultAsync(l => l.ListingId == id);
        return listing == null ? NotFound() : Ok(listing);
    }

    /// <summary>Create a listing.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Listing listing)
    {
        listing.CreatedAt = DateTime.UtcNow;
        listing.Status = "Pending";
        _context.Listings.Add(listing);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = listing.ListingId }, listing);
    }

    /// <summary>Update a listing.</summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] Listing listing)
    {
        var existing = await _context.Listings.FindAsync(id);
        if (existing == null) return NotFound();
        existing.PropertyType = listing.PropertyType;
        existing.DailyRate = listing.DailyRate;
        existing.Type = listing.Type;
        existing.Status = listing.Status;
        existing.CategoryId = listing.CategoryId;
        await _context.SaveChangesAsync();
        return NoContent();
    }

/// <summary>Approve or reject a listing.</summary>
    [HttpPost("{id}/approvals")]
    public async Task<IActionResult> AddApproval(int id, [FromBody] ListingApproval approval)
    {
        var listing = await _context.Listings.FindAsync(id);
        if (listing == null) return NotFound();
        approval.ListingId = id;
        _context.ListingApprovals.Add(approval);
        await _context.SaveChangesAsync();
        return Ok(approval);
    }
}
