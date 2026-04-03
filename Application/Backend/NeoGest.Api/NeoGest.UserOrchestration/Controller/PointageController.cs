using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using NeGest.UserOrchestration.Dto.Response;
using NeoGest.User.UserOrchestration.Repository;
using Microsoft.AspNetCore.Authorization;

namespace NeoGest.UserOrchestration.Controller
{
    public class RfidScanRequest {
        public string Tag { get; set; } = string.Empty;
    }
    
    public class AssignRfidRequest {
        public Guid UserId { get; set; }
        public string Tag { get; set; } = string.Empty;
    }

    [ApiController]
    [Route("neogest/api/pointage")]
    public class PointageController : ControllerBase
    {
        private readonly IUserOrchestrationRepository _repository;

        public PointageController(IUserOrchestrationRepository repository)
        {
            _repository = repository;
        }

        // Endpoint appelé par le système SGP pour le pointage
        [HttpPost("scan")]
        [AllowAnonymous] // Le SGP appelera sans token
        public async Task<IActionResult> ScanRfid([FromBody] RfidScanRequest request)
        {
            if (string.IsNullOrEmpty(request.Tag)) return BadRequest(new { Message = "Tag manquant." });
            
            var response = await _repository.ProcessRfidScanAsync(request.Tag);
            return Ok(response);
        }

        // Endpoint utilisé pour l'assignation d'un tag à un utilisateur
        [HttpPost("assign")]
        [AllowAnonymous] // Normalement via SGP ou Gateway
        public async Task<IActionResult> AssignRfid([FromBody] AssignRfidRequest request)
        {
            if (string.IsNullOrEmpty(request.Tag)) return BadRequest(new { Message = "Tag manquant." });

            var response = await _repository.AssignRfidTagAsync(request.UserId, request.Tag);
            return response.Status ? Ok(response) : BadRequest(response);
        }

        // Endpoint pour consulter l'historique de pointage par l'admin
        [HttpGet("history/{userId}")]
        [Authorize(Roles = "Admin,HubManager")]
        public async Task<IActionResult> GetAttendanceHistory(Guid userId)
        {
            var logs = await _repository.GetUserAttendanceAsync(userId);
            return Ok(logs);
        }
    }
}
