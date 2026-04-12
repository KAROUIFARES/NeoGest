namespace NeoGest.Common.Contracts
{
    public record ProductCreated(Guid Id, string Name, string Description, decimal Price, int Quantity, string WarehouseAddress, string? SlpIp = null, int? SlpPin = null);
}
