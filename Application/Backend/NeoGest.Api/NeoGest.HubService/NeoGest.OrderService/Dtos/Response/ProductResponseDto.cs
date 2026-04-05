namespace NeoGest.OrderService.Dtos.Response
{
    public record ProductResponseDto(
        Guid Id,
        string Name,
        string Description,
        decimal Price,
        int AvailableQuantity
    );
}
