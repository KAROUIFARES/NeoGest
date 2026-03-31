using System;
using AspNetCore.Identity.MongoDbCore.Models;
using MongoDbGenericRepository.Attributes;

namespace NeGesto.UserOrchestration.Entites
{
    // ============================================================
    //  UserEntity — NeoGest.UserOrchestration
    //  Entité principale représentant un utilisateur du système.
    //  Hérite de MongoIdentityUser<Guid> pour bénéficier nativement
    //  des fonctionnalités ASP.NET Core Identity (hash MDP, claims...).
    // ============================================================

    /// <summary>
    /// Représente un utilisateur NeoGest (employé, manager, admin).
    /// Stocké dans la collection "Users" de MongoDB.
    /// Chaque utilisateur est identifié par un GUID unique.
    /// </summary>
    [CollectionName("Users")]
    public class UserEntity : MongoIdentityUser<Guid>
    {
        /// <summary>Prénom de l'utilisateur.</summary>
        public string FirstName { get; set; } = string.Empty;

        /// <summary>Nom de famille de l'utilisateur.</summary>
        public string LastName { get; set; } = string.Empty;

        /// <summary>Numéro de téléphone (optionnel).</summary>
        public string? Phone { get; set; }

        /// <summary>
        /// Rôle de l'utilisateur dans le système NeoGest.
        /// Exemples : "Admin", "Manager", "Employe".
        /// </summary>
        public string Role { get; set; } = string.Empty;

        /// <summary>
        /// Identifiant unique du rôle.
        /// </summary>
        public Guid RoleId { get; set; }

        /// <summary>
        /// Mode de l'interface choisi par l'utilisateur (light/dark).
        /// </summary>
        public string ThemeMode { get; set; } = "light";

        /// <summary>
        /// Identifiant du badge RFID physique associé à l'utilisateur.
        /// Utilisé pour le pointage et le contrôle d'accès.
        /// </summary>
        public string RFID_Tag { get; set; } = string.Empty;

        /// <summary>
        /// Indique si l'utilisateur est autorisé à se connecter.
        /// Un administrateur peut désactiver un compte sans le supprimer.
        /// </summary>
        public bool CanLogin { get; set; } = true;

        /// <summary>
        /// Indique si l'utilisateur est actuellement pointé (présent).
        /// Mis à jour par le système de pointage RFID/ESP32.
        /// </summary>
        public bool IsClockedIn { get; set; } = false;
    }
}