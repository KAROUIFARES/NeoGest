namespace NeoGest.Common.Contracts
{
    public record OrderCreated(IEnumerable<OrderItemContract> Items);
    public record OrderItemContract(Guid ProductId, int Quantity);
}
