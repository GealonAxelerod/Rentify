using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.DTO.Incoming;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class StaffController : ControllerBase
{
    private readonly AppDbContext _context;

    public StaffController(AppDbContext context) => _context = context;

    /// <summary>Get all staff applications.</summary>
    [Authorize("AdminOnly")]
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
    [Authorize("AdminOnly")]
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

    // No raw "create application" endpoint here on purpose: the review flow
    // (AdminService.ReviewApplicationAsync) builds the staff account from
    // ApplicantPasswordHash, so applications must come from the auth routes
    // that store it — POST /api/auth/register-staff and /api/auth/apply-staff.

    /// <summary>Get all staff assignments.</summary>
    [Authorize("AdminOnly")]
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
    public async Task<IActionResult> Assign([FromBody] CreateStaffAssignmentRequest request)
    {
        var assignment = new StaffAssignment
        {
            UserId = request.UserId,
            ListingId = request.ListingId,
            Active = request.Active,
            ActiveAt = request.Active ? DateTime.UtcNow : null // server clock, not the client's
        };
        _context.StaffAssignments.Add(assignment);
        await _context.SaveChangesAsync();
        return Ok(assignment);
    }
}
