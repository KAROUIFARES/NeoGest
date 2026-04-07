using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NeoGest.OrderService.Dtos.Request;
using NeoGest.OrderService.Dtos.Response;
using NeoGest.OrderService.Services;

namespace NeoGest.OrderService.Controllers
{
    [ApiController]
    [Route("api/orders")]
    [Authorize(Roles = "HubManager,HubAgent")]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpGet]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult<IEnumerable<OrderResponseDto>>> GetAll()
        {
            var orders = await _orderService.GetAllOrdersAsync();
            return Ok(orders);
        }

        [HttpGet("my-orders")]
        public async Task<ActionResult<IEnumerable<OrderResponseDto>>> GetMyOrders()
        {
            var userIdStr = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var orders = await _orderService.GetAllOrdersAsync();
            var myOrders = orders.Where(o => o.AssignedAgentId == userId);
            
            return Ok(myOrders);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<OrderResponseDto>> GetById(Guid id)
        {
            var order = await _orderService.GetOrderByIdAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        [HttpPost]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult<OrderResponseDto>> Create(OrderRequestDto orderDto)
        {
            try
            {
                var order = await _orderService.CreateOrderAsync(orderDto);
                return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
            }
            catch (KeyNotFoundException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult> Update(Guid id, OrderRequestDto orderDto)
        {
            try
            {
                await _orderService.UpdateOrderAsync(id, orderDto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpPost("{id}/cancel")]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult> Cancel(Guid id)
        {
            try
            {
                await _orderService.CancelOrderAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpPost("{id}/confirm")]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult> Confirm(Guid id)
        {
            try
            {
                await _orderService.ConfirmOrderAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpPost("{id}/assign")]
        [Authorize(Roles = "HubManager")]
        public async Task<ActionResult> Assign(Guid id, AssignmentRequestDto assignmentDto)
        {
            try
            {
                await _orderService.AssignOrderAsync(id, assignmentDto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpPost("{id}/complete")]
        public async Task<ActionResult> Complete(Guid id)
        {
            try
            {
                await _orderService.CompletePreparationAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
