using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeoGest.ProductService.Dtos.Request;
using NeoGest.ProductService.Dtos.Response;
using NeoGest.ProductService.Services;

namespace NeoGest.ProductService.Controller
{
    /// <summary>
    /// Contrôleur responsable de la gestion du catalogue des produits dans l'entrepôt.
    /// Accessible par Admin, ManagerEntrepot, et HubManager.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,ManagerEntrepot,HubManager,HubAgent")]
    public class ProductController : ControllerBase
    {
        private readonly IProductService _productService;
        private readonly HttpClient _httpClient;

        public ProductController(IProductService productService, IHttpClientFactory httpClientFactory)
        {
            _productService = productService;
            _httpClient = httpClientFactory.CreateClient();
        }

        [HttpPost("{id}/locate")]
        public async Task<IActionResult> LocateAsync(Guid id)
        {
            var product = await _productService.GetByIdAsync(id);
            if (product == null) return NotFound();

            if (string.IsNullOrEmpty(product.SlpIp) || !product.SlpPin.HasValue)
            {
                return BadRequest("Ce produit n'a pas de localisation SLP configurée.");
            }

            try
            {
                // Appel direct à l'ESP32
                var response = await _httpClient.GetAsync($"http://{product.SlpIp}/locate?pin={product.SlpPin}");
                if (response.IsSuccessStatusCode)
                {
                    return Ok(new { message = "Localisation activée avec succès." });
                }
                return StatusCode((int)response.StatusCode, "L'ESP32 a retourné une erreur.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erreur de communication avec l'ESP32 : {ex.Message}");
            }
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyCollection<ProductResponseDto>>> GetAsync()
        {
            var products = await _productService.GetAllAsync();
            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductResponseDto>> GetByIdAsync(Guid id)
        {
            var product = await _productService.GetByIdAsync(id);
            if (product == null)
            {
                return NotFound();
            }
            return Ok(product);
        }

        [HttpPost]
        public async Task<ActionResult<ProductResponseDto>> PostAsync(ProductRequestDto productDto)
        {
            var product = await _productService.CreateAsync(productDto);
            return CreatedAtAction(nameof(GetByIdAsync), new { id = product.Id }, product);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutAsync(Guid id, ProductRequestDto productDto)
        {
            try
            {
                await _productService.UpdateAsync(id, productDto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            await _productService.DeleteAsync(id);
            return NoContent();
        }
    }
}
