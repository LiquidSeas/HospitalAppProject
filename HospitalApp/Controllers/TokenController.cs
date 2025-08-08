// Create this file: HospitalApp/Controllers/TokenController.cs

using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace HospitalApp.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api")]
    public class TokenController : ControllerBase
    {
        private readonly ILogger<TokenController> _logger;

        public TokenController(ILogger<TokenController> logger)
        {
            _logger = logger;
        }

        [HttpGet("token")]
        public async Task<IActionResult> GetAccessToken()
        {
            try
            {
                // Get the access token from the authenticated user's context
                var accessToken = await HttpContext.GetTokenAsync("access_token");

                if (string.IsNullOrEmpty(accessToken))
                {
                    _logger.LogWarning("No access token found for user {UserId}", User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                    return Unauthorized(new { error = "No access token available" });
                }

                _logger.LogInformation("Access token retrieved successfully for user {UserId}", User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                return Ok(new { accessToken = accessToken });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving access token");
                return StatusCode(500, new { error = "Failed to retrieve access token" });
            }
        }

        [HttpGet("user")]
        public IActionResult GetUserInfo()
        {
            try
            {
                if (!User.Identity.IsAuthenticated)
                {
                    return Unauthorized();
                }

                var userInfo = new
                {
                    name = User.Identity.Name ?? User.FindFirst("name")?.Value,
                    email = User.FindFirst("email")?.Value ?? User.FindFirst(ClaimTypes.Email)?.Value,
                    sub = User.FindFirst("sub")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
                    picture = User.FindFirst("picture")?.Value,
                    // Your custom metadata from the Auth0 action
                    userEmail = GetCustomClaimString("https://hospitalapi.com/userEmail"),
                    title = GetCustomClaimString("https://hospitalapi.com/title"),
                    firstName = GetCustomClaimString("https://hospitalapi.com/firstName"),
                    lastName = GetCustomClaimString("https://hospitalapi.com/lastName"),
                    // Legacy metadata structure (for backward compatibility)
                    userMetadata = new
                    {
                        userEmail = GetCustomClaimString("https://hospitalapi.com/userEmail"),
                        title = GetCustomClaimString("https://hospitalapi.com/title"),
                        first_name = GetCustomClaimString("https://hospitalapi.com/firstName"),
                        last_name = GetCustomClaimString("https://hospitalapi.com/lastName")
                    },
                    // All claims for debugging
                    allClaims = User.Claims.Select(c => new { c.Type, c.Value }).ToList()
                };

                return Ok(userInfo);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving user info");
                return StatusCode(500, new { error = "Failed to retrieve user info" });
            }
        }

        private object GetCustomClaim(string claimType)
        {
            var claim = User.FindFirst(claimType)?.Value;
            if (string.IsNullOrEmpty(claim))
                return new { };

            try
            {
                return System.Text.Json.JsonSerializer.Deserialize<object>(claim);
            }
            catch
            {
                return claim;
            }
        }

        private string GetCustomClaimString(string claimType)
        {
            return User.FindFirst(claimType)?.Value ?? "";
        }

        private string[] GetCustomClaimArray(string claimType)
        {
            var claim = User.FindFirst(claimType)?.Value;
            if (string.IsNullOrEmpty(claim))
                return new string[0];

            try
            {
                return System.Text.Json.JsonSerializer.Deserialize<string[]>(claim) ?? new string[0];
            }
            catch
            {
                return new[] { claim };
            }
        }
    }
}