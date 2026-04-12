using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeoGest.Common;
using NeoGest.ProductService.Dtos.Request;
using NeoGest.ProductService.Dtos.Response;
using NeoGest.ProductService.Entities;

namespace NeoGest.ProductService.Controller
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,ManagerEntrepot,HubManager")]
    public class SLPController : ControllerBase
    {
        private readonly IRepository<SLPEntity> _slpRepository;
        private readonly IRepository<ProductEntity> _productRepository;

        public SLPController(IRepository<SLPEntity> slpRepository, IRepository<ProductEntity> productRepository)
        {
            _slpRepository = slpRepository;
            _productRepository = productRepository;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyCollection<SLPResponseDto>>> GetAsync()
        {
            var slps = await _slpRepository.GetAllAsync();
            var products = await _productRepository.GetAllAsync();

            var response = slps.Select(slp => {
                var usedPins = products.Where(p => p.SlpIp == slp.IpAddress).Select(p => p.SlpPin).ToList();
                return new SLPResponseDto(
                    slp.Id,
                    slp.Name,
                    slp.IpAddress,
                    slp.TotalPins,
                    slp.TotalPins - usedPins.Count,
                    slp.IsActive
                );
            }).ToList();

            return Ok(response);
        }

        [HttpGet("{ip}/available-pins")]
        public async Task<ActionResult<IEnumerable<int>>> GetAvailablePins(string ip)
        {
            var slp = await _slpRepository.GetAsync(s => s.IpAddress == ip);
            if (slp == null) return NotFound("SLP not found");

            var products = await _productRepository.GetAllAsync(p => p.SlpIp == ip);
            var usedPins = products.Where(p => p.SlpPin.HasValue).Select(p => p.SlpPin.Value).ToHashSet();

            var availablePins = new List<int>();
            for (int i = 0; i < slp.TotalPins; i++)
            {
                if (!usedPins.Contains(i)) availablePins.Add(i);
            }

            return Ok(availablePins);
        }

        [HttpPost]
        public async Task<ActionResult<SLPResponseDto>> PostAsync(SLPRequestDto slpDto)
        {
            var slp = new SLPEntity
            {
                Id = Guid.NewGuid(),
                Name = slpDto.Name,
                IpAddress = slpDto.IpAddress,
                TotalPins = slpDto.TotalPins,
                IsActive = true,
                CreatedAt = DateTimeOffset.Now
            };

            await _slpRepository.CreateAsync(slp);

            return CreatedAtAction(nameof(GetAsync), new { id = slp.Id }, new SLPResponseDto(slp.Id, slp.Name, slp.IpAddress, slp.TotalPins, slp.TotalPins, true));
        }

        [HttpPut("{id}/toggle")]
        public async Task<IActionResult> ToggleStatusAsync(Guid id)
        {
            var slp = await _slpRepository.GetAsync(id);
            if (slp == null) return NotFound();

            slp.IsActive = !slp.IsActive;
            await _slpRepository.UpdateAsync(slp);

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            await _slpRepository.RemoveAsync(id);
            return NoContent();
        }
    }
}
