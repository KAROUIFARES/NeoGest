using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.ProductService.Entities;

namespace NeoGest.ProductService.Consumers
{
    public class OrderCancelledConsumer : IConsumer<OrderCancelled>
    {
        private readonly IRepository<ProductEntity> _repository;

        public OrderCancelledConsumer(IRepository<ProductEntity> repository)
        {
            _repository = repository;
        }

        public async Task Consume(ConsumeContext<OrderCancelled> context)
        {
            var message = context.Message;

            foreach (var item in message.Items)
            {
                var product = await _repository.GetAsync(item.ProductId);
                if (product != null)
                {
                    product.Quantity += item.Quantity;
                    await _repository.UpdateAsync(product);
                }
            }
        }
    }
}
