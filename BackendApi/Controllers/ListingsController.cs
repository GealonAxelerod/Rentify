using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.DTO.Incoming;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ListingsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ListingsController(AppDbContext context) => _context = context;

    /// <summary>Get all listings (public storefront).</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var listings = await _context.Listings
            .Include(l => l.Category)
            .Include(l => l.Owner)
            .ToListAsync();
        return Ok(listings);
    }

    /// <summary>Get a listing by ID (public storefront).</summary>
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
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateListingRequest request)
    {
        if (!int.TryParse(User.FindFirst("sub")?.Value, out var ownerUserId))
            return Unauthorized();

        var listing = new Listing
        {
            CategoryId = request.CategoryId,
            OwnerUserId = ownerUserId, // the caller — never client-supplied
            Title = request.Title,
            PropertyType = request.PropertyType,
            DailyRate = request.DailyRate,
            Type = request.Type,
            Status = "pending", // always starts pending; approvers move it on
            CreatedAt = DateTime.UtcNow
        };
        _context.Listings.Add(listing);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = listing.ListingId }, listing);
    }

    /// <summary>Update a listing.</summary>
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateListingRequest request)
    {
        var existing = await _context.Listings.FindAsync(id);
        if (existing == null) return NotFound();
        // Content fields only. Status, ApproveUserId, CreatedAt and the owner
        // are server-controlled (approvals go through POST {id}/approvals).
        existing.Title = request.Title;
        existing.PropertyType = request.PropertyType;
        existing.DailyRate = request.DailyRate;
        existing.Type = request.Type;
        existing.CategoryId = request.CategoryId;
        await _context.SaveChangesAsync();
        return NoContent();
    }

/// <summary>Approve or reject a listing.</summary>
    [Authorize("AdminOrStaff")]
    [HttpPost("{id}/approvals")]
    public async Task<IActionResult> AddApproval(int id, [FromBody] CreateApprovalRequest request)
    {
        if (!int.TryParse(User.FindFirst("sub")?.Value, out var reviewerUserId))
            return Unauthorized();

        var listing = await _context.Listings.FindAsync(id);
        if (listing == null) return NotFound();
        var approval = new ListingApproval
        {
            ListingId = id,
            ReviewerUserId = reviewerUserId, // the reviewing caller — never client-supplied
            Decision = request.Decision,
            ReviewedAt = DateTime.UtcNow,
            Notes = request.Notes
        };
        _context.ListingApprovals.Add(approval);
        await _context.SaveChangesAsync();
        return Ok(approval);
    }
}
