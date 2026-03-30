using System.ComponentModel.DataAnnotations;

namespace NeoGest.ProductService.Dtos.Request
{
    public class ProductRequestDto
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        public DateTimeOffset EntryDate { get; set; }

        [Required]
        public DateTimeOffset ManufacturingDate { get; set; }

        [Required]
        public DateTimeOffset ExpiryDate { get; set; }

        [Required]
        public string WarehouseAddress { get; set; } = string.Empty;
    }
}
