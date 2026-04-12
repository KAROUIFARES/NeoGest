using System.ComponentModel.DataAnnotations;

namespace NeoGest.ProductService.Dtos.Request
{
    public class ProductRequestDto
    {
        [Required(ErrorMessage = "Le nom du produit est requis.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Le nom doit comporter entre 3 et 100 caractères.")]
        public string Name { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "La description ne peut dépasser 500 caractères.")]
        public string Description { get; set; } = string.Empty;

        [Range(0, double.MaxValue, ErrorMessage = "Le prix doit être positif.")]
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

        [Range(0, int.MaxValue, ErrorMessage = "Le seuil de réapprovisionnement doit être positif.")]
        public int ReorderQuantity { get; set; }

        public string? SlpIp { get; set; }

        public int? SlpPin { get; set; }
    }
}
