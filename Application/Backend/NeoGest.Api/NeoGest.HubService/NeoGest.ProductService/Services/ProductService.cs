using NeoGest.Common;
using NeoGest.Common.Contracts;
using MassTransit;
using NeoGest.ProductService.Dtos.Request;
using NeoGest.ProductService.Dtos.Response;
using NeoGest.ProductService.Entities;

namespace NeoGest.ProductService.Services
{
    public class ProductService : IProductService
    {
        private readonly IRepository<ProductEntity> _repository;
        private readonly IPublishEndpoint _publishEndpoint;

        public ProductService(IRepository<ProductEntity> repository, IPublishEndpoint publishEndpoint)
        {
            _repository = repository;
            _publishEndpoint = publishEndpoint;
        }

        public async Task<IReadOnlyCollection<ProductResponseDto>> GetAllAsync()
        {
            var products = await _repository.GetAllAsync();
            return products.Select(p => MapToResponseDto(p)).ToList();
        }

        public async Task<ProductResponseDto?> GetByIdAsync(Guid id)
        {
            var product = await _repository.GetAsync(id);
            return product == null ? null : MapToResponseDto(product);
        }

        public async Task<ProductResponseDto> CreateAsync(ProductRequestDto productDto)
        {
            var product = new ProductEntity
            {
                Id = Guid.NewGuid(),
                Name = productDto.Name,
                Description = productDto.Description,
                Price = productDto.Price,
                Quantity = productDto.Quantity,
                EntryDate = productDto.EntryDate,
                ManufacturingDate = productDto.ManufacturingDate,
                ExpiryDate = productDto.ExpiryDate,
                WarehouseAddress = productDto.WarehouseAddress,
                ReorderQuantity = productDto.ReorderQuantity,
                SlpIp = productDto.SlpIp,
                SlpPin = productDto.SlpPin
            };

            await _repository.CreateAsync(product);

            // Publish Event
            await _publishEndpoint.Publish(new ProductCreated(product.Id, product.Name, product.Description, product.Price, product.Quantity, product.WarehouseAddress, product.SlpIp, product.SlpPin));

            return MapToResponseDto(product);
        }

        public async Task UpdateAsync(Guid id, ProductRequestDto productDto)
        {
            var existingProduct = await _repository.GetAsync(id);
            if (existingProduct == null)
            {
                throw new KeyNotFoundException($"Produit avec l'ID {id} non trouvé.");
            }

            existingProduct.Name = productDto.Name;
            existingProduct.Description = productDto.Description;
            existingProduct.Price = productDto.Price;
            existingProduct.Quantity = productDto.Quantity;
            existingProduct.EntryDate = productDto.EntryDate;
            existingProduct.ManufacturingDate = productDto.ManufacturingDate;
            existingProduct.ExpiryDate = productDto.ExpiryDate;
            existingProduct.WarehouseAddress = productDto.WarehouseAddress;
            existingProduct.ReorderQuantity = productDto.ReorderQuantity;
            existingProduct.SlpIp = productDto.SlpIp;
            existingProduct.SlpPin = productDto.SlpPin;

            await _repository.UpdateAsync(existingProduct);

            // Publish Event
            await _publishEndpoint.Publish(new ProductUpdated(existingProduct.Id, existingProduct.Name, existingProduct.Description, existingProduct.Price, existingProduct.Quantity, existingProduct.WarehouseAddress, existingProduct.SlpIp, existingProduct.SlpPin));
        }

        public async Task DeleteAsync(Guid id)
        {
            await _repository.RemoveAsync(id);

            // Publish Event
            await _publishEndpoint.Publish(new ProductDeleted(id));
        }

        private static ProductResponseDto MapToResponseDto(ProductEntity product)
        {
            return new ProductResponseDto(
                product.Id,
                product.Name,
                product.Description,
                product.Price,
                product.Quantity,
                product.EntryDate,
                product.ManufacturingDate,
                product.ExpiryDate,
                product.WarehouseAddress,
                product.ReorderQuantity,
                product.SlpIp,
                product.SlpPin
            );
        }
    }
}
