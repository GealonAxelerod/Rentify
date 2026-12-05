using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Rentify_Project_api.DTO.Outcoming
{
    public class AuthResponse
    {
        public string Message { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; } = DateTime.UtcNow;
    }
}