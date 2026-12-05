using System;
using Microsoft.IdentityModel.Tokens;

namespace Rentify_Project_api.Services;

public sealed record JwtSettings(string Issuer, string Audience, SymmetricSecurityKey SigningKey);

