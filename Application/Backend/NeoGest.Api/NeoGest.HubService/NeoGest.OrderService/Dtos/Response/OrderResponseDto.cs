namespace NeoGest.OrderService.Dtos.Response
{
    public record OrderResponseDto(
        Guid Id,
        string OrderNumber,
        DateTimeOffset CreatedDate,
        decimal TotalPrice,
        string FirstName,
        string LastName,
        string Phone,
        string Status,
        IEnumerable<OrderItemResponseDto> Items,
        Guid? AssignedAgentId = null,
        string? AssignedAgentName = null,
        string? PreparationRemark = null
    );

    public record OrderItemResponseDto(
        Guid ProductId,
        string ProductName,
        decimal UnitPrice,
        int Quantity,
        string WarehouseAddress = "",
        string? SlpIp = null,
        int? SlpPin = null
    );
}
