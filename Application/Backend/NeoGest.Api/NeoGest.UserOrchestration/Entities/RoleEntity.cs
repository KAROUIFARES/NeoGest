using System;
using AspNetCore.Identity.MongoDbCore.Models;
using MongoDbGenericRepository.Attributes;

namespace NeGesto.UserOrchestration.Entites
{
    // ============================================================
    //  RoleEntity — NeoGest.UserOrchestration
    //  Entité personnalisée pour les rôles Identity.
    //  Ajoute une propriété 'IsEnabled' pour désactiver un rôle
    //  sans le supprimer physiquement.
    // ============================================================

    [CollectionName("Roles")]
    public class RoleEntity : MongoIdentityRole<Guid>
    {
        /// <summary>
        /// Indique si le rôle est actif.
        /// Un rôle désactivé ne devrait plus être assignable.
        /// </summary>
        public bool IsEnabled { get; set; } = true;

        /// <summary>
        /// Constructeur par défaut requis par Identity/MongoDB.
        /// </summary>
        public RoleEntity() : base()
        {
        }

        /// <summary>
        /// Initialise un nouveau rôle avec son nom.
        /// </summary>
        /// <param name="roleName">Nom du rôle.</param>
        public RoleEntity(string roleName) : base(roleName)
        {
        }
    }
}
