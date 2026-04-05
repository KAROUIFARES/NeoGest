namespace NeoGest.Common.Contracts
{
    public record OrderCancelled(IEnumerable<OrderItemContract> Items);
}
