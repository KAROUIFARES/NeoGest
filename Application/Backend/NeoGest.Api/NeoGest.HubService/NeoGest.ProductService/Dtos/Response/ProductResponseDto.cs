namespace NeoGest.ProductService.Dtos.Response
{
    public record ProductResponseDto(
        Guid Id,
        string Name,
        string Description,
        decimal Price,
        int Quantity,
        DateTimeOffset EntryDate,
        DateTimeOffset ManufacturingDate,
        DateTimeOffset ExpiryDate,
        string WarehouseAddress,
        int ReorderQuantity
    );
}
