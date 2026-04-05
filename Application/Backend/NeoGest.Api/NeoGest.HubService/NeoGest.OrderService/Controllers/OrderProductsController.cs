using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeoGest.OrderService.Dtos.Response;
using NeoGest.OrderService.Services;

namespace NeoGest.OrderService.Controllers
{
    [ApiController]
    [Route("api/orders/products")]
    [Authorize(Roles = "HubManager")]
    public class OrderProductsController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderProductsController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductResponseDto>>> GetProducts()
        {
            var products = await _orderService.GetCachedProductsAsync();
            return Ok(products);
        }
    }
}
