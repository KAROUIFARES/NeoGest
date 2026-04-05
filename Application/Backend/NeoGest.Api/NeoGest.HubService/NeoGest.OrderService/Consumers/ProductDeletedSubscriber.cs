using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.OrderService.Entities;

namespace NeoGest.OrderService.Consumers
{
    public class ProductDeletedSubscriber : IConsumer<ProductDeleted>
    {
        private readonly IRepository<ProductCache> _repository;

        public ProductDeletedSubscriber(IRepository<ProductCache> repository)
        {
            _repository = repository;
        }

        public async Task Consume(ConsumeContext<ProductDeleted> context)
        {
            var message = context.Message;
            var product = await _repository.GetAsync(message.Id);

            if (product != null)
            {
                await _repository.RemoveAsync(message.Id);
            }
        }
    }
}
