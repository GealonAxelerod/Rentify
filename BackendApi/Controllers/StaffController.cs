using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StaffController : ControllerBase
{
    private readonly AppDbContext _context;

    public StaffController(AppDbContext context) => _context = context;

    /// <summary>Get all staff applications.</summary>
    [HttpGet("applications")]
    public async Task<IActionResult> GetApplications()
    {
        var apps = await _context.StaffApplications
            .Include(a => a.Applicant)
            .Include(a => a.Listing)
            .ToListAsync();
        return Ok(apps);
    }

    /// <summary>Get a staff application by ID.</summary>
    [HttpGet("applications/{id}")]
    public async Task<IActionResult> GetApplicationById(int id)
    {
        var app = await _context.StaffApplications
            .Include(a => a.Applicant)
            .Include(a => a.Listing)
            .Include(a => a.Reviewer)
            .FirstOrDefaultAsync(a => a.ApplicationId == id);
        return app == null ? NotFound() : Ok(app);
    }

    /// <summary>Submit a staff application.</summary>
    [HttpPost("applications")]
    public async Task<IActionResult> Apply([FromBody] StaffApplication application)
    {
        application.Status = "Pending";
        _context.StaffApplications.Add(application);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetApplicationById), new { id = application.ApplicationId }, application);
    }

    /// <summary>Review a staff application (approve/reject).</summary>
    [HttpPut("applications/{id}/review")]
    public async Task<IActionResult> Review(int id, [FromBody] ReviewApplicationRequest request)
    {
        var app = await _context.StaffApplications.FindAsync(id);
        if (app == null) return NotFound();
        app.Status = request.Decision;
        app.ReviewedBy = request.ReviewedBy;
        app.ReviewedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>Get all staff assignments.</summary>
    [HttpGet("assignments")]
    public async Task<IActionResult> GetAssignments()
    {
        var assignments = await _context.StaffAssignments
            .Include(a => a.StaffUser)
            .Include(a => a.Listing)
            .ToListAsync();
        return Ok(assignments);
    }

    /// <summary>Assign staff to a listing.</summary>
    [HttpPost("assignments")]
    public async Task<IActionResult> Assign([FromBody] StaffAssignment assignment)
    {
        _context.StaffAssignments.Add(assignment);
        await _context.SaveChangesAsync();
        return Ok(assignment);
    }
}

public record ReviewApplicationRequest(string Decision, int ReviewedBy);
