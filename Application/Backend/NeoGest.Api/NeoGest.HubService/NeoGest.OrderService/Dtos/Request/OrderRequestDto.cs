namespace NeoGest.OrderService.Dtos.Request
{
    public record OrderRequestDto(
        string FirstName,
        string LastName,
        string Phone,
        IEnumerable<OrderItemRequestDto> Items
    );

    public record OrderItemRequestDto(
        Guid ProductId,
        int Quantity
    );
}
