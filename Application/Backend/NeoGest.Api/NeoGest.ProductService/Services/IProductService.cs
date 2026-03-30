using NeoGest.ProductService.Dtos.Request;
using NeoGest.ProductService.Dtos.Response;

namespace NeoGest.ProductService.Services
{
    public interface IProductService
    {
        Task<IReadOnlyCollection<ProductResponseDto>> GetAllAsync();
        Task<ProductResponseDto?> GetByIdAsync(Guid id);
        Task<ProductResponseDto> CreateAsync(ProductRequestDto productDto);
        Task UpdateAsync(Guid id, ProductRequestDto productDto);
        Task DeleteAsync(Guid id);
    }
}
