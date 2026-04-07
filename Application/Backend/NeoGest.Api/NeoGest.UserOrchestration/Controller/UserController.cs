using System;
using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using NeGest.UserOrchestration.Dto.Response;
using NeGesto.UserOrchestration.Dtos;
using NeGesto.UserOrchestration.Entites;
using NeoGest.User.UserOrchestration.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using System.Net.Http;
using Microsoft.Extensions.Configuration;

namespace NeoGest.UserOrchestration.Controller
{
    [ApiController]
    [Route("neogest/api/user")]
    public class UserController : ControllerBase
    {
        private readonly IUserOrchestrationRepository _repository;
        private readonly ILogger<UserController> _logger;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;

        public UserController(IUserOrchestrationRepository repository, 
                              ILogger<UserController> logger,
                              IHttpClientFactory httpClientFactory,
                              IConfiguration configuration)
        {
            _repository = repository;
            _logger = logger;
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
        }

        // ╔══════════════════════════════════════════════════════╗
        //  1. GESTION DES UTILISATEURS (ADMIN)
        // ╚══════════════════════════════════════════════════════╝

        [HttpPost("AddEmployee")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddEmployeeAsync([FromBody] AddUserRequest request)
        {
            var response = await _repository.AddUserResponseAsync(request);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpGet("users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsersAsync()
        {
            var users = await _repository.GetAllUsersAsync();
            return Ok(users);
        }

        [HttpGet("hubagents")]
        [Authorize(Roles = "Admin,HubManager")]
        public async Task<IActionResult> GetHubAgentsAsync()
        {
            var users = await _repository.GetUsersByRoleAsync("HubAgent");
            return Ok(users);
        }

        [HttpGet("{userId}")]
        [Authorize]
        public async Task<IActionResult> GetUserByIdAsync(Guid userId)
        {
            var user = await _repository.GetUserByIdAsync(userId);
            return user != null ? Ok(user) : NotFound(new { Message = "Utilisateur introuvable." });
        }

        [HttpPatch("{userId}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleUserStatusAsync(Guid userId, [FromQuery] bool canLogin)
        {
            var response = await _repository.ToggleUserStatusAsync(userId, canLogin);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpPatch("{userId}/theme")]
        [Authorize]
        public async Task<IActionResult> UpdateThemeAsync(Guid userId, [FromQuery] string themeMode)
        {
            var response = await _repository.UpdateThemeAsync(userId, themeMode);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpPut("{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateUserAsync(Guid userId, [FromBody] UpdateUserRequest request)
        {
            var response = await _repository.UpdateUserAsync(userId, request);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpPatch("{userId}/rfid")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateUserRfidTagAsync(Guid userId, [FromBody] UpdateRfidRequest request)
        {
            var response = await _repository.UpdateUserRfidTagAsync(userId, request.RFID_Tag);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  2. AUTHENTIFICATION
        // ╚══════════════════════════════════════════════════════╝

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> LoginAsync([FromBody] UserLoginRequest request)
        {
            var deviceInfo = $"IP:{HttpContext.Connection.RemoteIpAddress} | UA:{Request.Headers["User-Agent"]}";
            try 
            {
                var authResponse = await _repository.LoginAsync(request, deviceInfo);
                
                if (authResponse == null)
                    return Unauthorized(new { Message = "Identifiants invalides ou compte désactivé.", Status = false });

                return Ok(authResponse);
            }
            catch (Exception ex) when (ex.Message.Contains("Pointage"))
            {
                return Unauthorized(new { Message = ex.Message, Status = false });
            }
        }

        [HttpPost("logout")]
        [Authorize]
        public async Task<IActionResult> LogoutAsync([FromBody] LogoutRequest request)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            var token = Request.Headers["Authorization"].ToString().Replace("Bearer ", "");
            
            var response = await _repository.LogoutAsync(userId!, token, request.RefreshToken);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  3. MOT DE PASSE (ADMIN/ME)
        // ╚══════════════════════════════════════════════════════╝

        [HttpPatch("admin/change-password/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminChangePasswordAsync(Guid userId, [FromBody] AdminChangePasswordRequest request)
        {
            var response = await _repository.AdminChangePasswordAsync(userId, request);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> Me()
        {
            var email = User.Identity?.Name;
            if (string.IsNullOrEmpty(email)) return Unauthorized();

            var user = await _repository.GetAllUsersAsync();
            var me = user.FirstOrDefault(u => u.Email == email || u.UserName == email);
            return me != null ? Ok(me) : NotFound();
        }

        // ╔══════════════════════════════════════════════════════╗
        //  4. GESTION DES RÔLES (ADMIN)
        // ╚══════════════════════════════════════════════════════╝

        [HttpGet("roles")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllRolesAsync()
        {
            var roles = await _repository.GetAllRolesAsync();
            return Ok(roles);
        }

        [HttpPost("roles")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddRoleAsync([FromBody] AddRoleRequest request)
        {
            var response = await _repository.AddRoleAsync(request);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        [HttpPatch("roles/{roleName}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleRoleStatusAsync(string roleName, [FromQuery] bool isEnabled)
        {
            var response = await _repository.ToggleRoleStatusAsync(roleName, isEnabled);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  5. SGP READER PROXY (Lecteur RFID ESP32)
        // ╚══════════════════════════════════════════════════════╝

        [HttpGet("sgp/mode/assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SgpAssignMode([FromQuery] Guid userId)
        {
            var readerIp = _configuration["SgpSettings:ReaderIp"];
            if (string.IsNullOrEmpty(readerIp))
            {
                _logger.LogWarning("SGP Reader IP non configurée dans appsettings.json");
                return StatusCode(500, new { Message = "SGP Reader IP is not configured on server." });
            }

            var url = $"{readerIp.TrimEnd('/')}/mode/assign?userId={userId}";
            _logger.LogInformation("Proxying SGP Assign Mode request to: {Url}", url);

            try
            {
                var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(5);
                var response = await client.GetAsync(url);
                
                if (response.IsSuccessStatusCode)
                {
                    var content = await response.Content.ReadAsStringAsync();
                    return Ok(new { Message = content, Status = true });
                }

                return StatusCode((int)response.StatusCode, new { Message = "Le lecteur SGP a répondu avec une erreur.", Status = false });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur de communication avec le lecteur SGP à l'adresse {Url}", url);
                return StatusCode(503, new { Message = "Could not communicate with the SGP reader (Server-side timeout or unreachable).", Status = false });
            }
        }
    }
}
