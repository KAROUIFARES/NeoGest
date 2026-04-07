using NeoGest.OrderService.Dtos.Request;
using NeoGest.OrderService.Dtos.Response;

namespace NeoGest.OrderService.Services
{
    public interface IOrderService
    {
        Task<IReadOnlyCollection<OrderResponseDto>> GetAllOrdersAsync();
        Task<OrderResponseDto?> GetOrderByIdAsync(Guid id);
        Task<OrderResponseDto> CreateOrderAsync(OrderRequestDto orderDto);
        Task UpdateOrderAsync(Guid id, OrderRequestDto orderDto);
        Task CancelOrderAsync(Guid id);
        Task ConfirmOrderAsync(Guid id);
        Task AssignOrderAsync(Guid id, AssignmentRequestDto assignmentDto);
        Task CompletePreparationAsync(Guid id);
        Task<IReadOnlyCollection<ProductResponseDto>> GetCachedProductsAsync();
    }
}
