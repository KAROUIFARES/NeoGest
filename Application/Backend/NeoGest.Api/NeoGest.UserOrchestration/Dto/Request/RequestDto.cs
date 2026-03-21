using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace NeGesto.UserOrchestration.Dtos
{
    // ============================================================
    //  DTOs de Requête — NeoGest.UserOrchestration
    //  Contient tous les objets de transfert de données en entrée
    //  des APIs du microservice de gestion des utilisateurs.
    // ============================================================

    /// <summary>
    /// Requête pour créer un nouvel utilisateur (employé).
    /// Utilisée par l'administrateur pour inscrire un employé dans le système.
    /// </summary>
    public record AddUserRequest
    (
        /// <summary>Prénom de l'utilisateur.</summary>
        [Required(ErrorMessage = "Le prénom est obligatoire.")]
        [MaxLength(50, ErrorMessage = "Le prénom ne peut pas dépasser 50 caractères.")]
        string FirstName,

        /// <summary>Nom de famille de l'utilisateur.</summary>
        [Required(ErrorMessage = "Le nom est obligatoire.")]
        [MaxLength(50, ErrorMessage = "Le nom ne peut pas dépasser 50 caractères.")]
        string LastName,

        /// <summary>Nom d'utilisateur unique (login).</summary>
        [Required(ErrorMessage = "Le nom d'utilisateur est obligatoire.")]
        [MaxLength(30, ErrorMessage = "Le nom d'utilisateur ne peut pas dépasser 30 caractères.")]
        string UserName,

        /// <summary>Adresse email unique de l'utilisateur.</summary>
        [Required(ErrorMessage = "L'email est obligatoire.")]
        [EmailAddress(ErrorMessage = "Format d'email invalide.")]
        string Email,

        /// <summary>Mot de passe initial de l'utilisateur.</summary>
        [Required(ErrorMessage = "Le mot de passe est obligatoire.")]
        [MinLength(8, ErrorMessage = "Le mot de passe doit contenir au moins 8 caractères.")]
        [PasswordPropertyText]
        string Password,

        /// <summary>Numéro de téléphone de l'utilisateur (optionnel).</summary>
        string? Phone,

        /// <summary>Identifiant unique (Guid) du rôle attribué à l'utilisateur.</summary>
        [Required(ErrorMessage = "Le rôle est obligatoire.")]
        Guid RoleId,

        /// <summary>Identifiant du badge RFID associé à l'utilisateur.</summary>
        [Required(ErrorMessage = "Le tag RFID est obligatoire.")]
        string RFID_Tag
    );

    /// <summary>
    /// Requête pour l'authentification d'un utilisateur.
    /// Utilisée pour obtenir un token JWT en échange de credentials valides.
    /// </summary>
    public record UserLoginRequest
    (
        /// <summary>Adresse email de l'utilisateur.</summary>
        [Required(ErrorMessage = "L'email est obligatoire.")]
        [EmailAddress(ErrorMessage = "Format d'email invalide.")]
        string Email,

        /// <summary>Mot de passe de l'utilisateur.</summary>
        [Required(ErrorMessage = "Le mot de passe est obligatoire.")]
        [PasswordPropertyText]
        string Password
    );

    /// <summary>
    /// Requête pour qu'un administrateur change le mot de passe d'un utilisateur.
    /// Aucune connaissance de l'ancien mot de passe n'est requise pour l'admin.
    /// </summary>
    public record AdminChangePasswordRequest
    (
        /// <summary>Nouveau mot de passe souhaité.</summary>
        [Required(ErrorMessage = "Le nouveau mot de passe est obligatoire.")]
        [MinLength(8, ErrorMessage = "Le mot de passe doit contenir au moins 8 caractères.")]
        [PasswordPropertyText]
        string NewPassword,

        /// <summary>Confirmation du nouveau mot de passe (doit correspondre à NewPassword).</summary>
        [Required(ErrorMessage = "La confirmation du mot de passe est obligatoire.")]
        [PasswordPropertyText]
        string ConfirmNewPassword
    );

    /// <summary>
    /// Requête pour la déconnexion d'un utilisateur.
    /// Le refresh token est utilisé pour invalider la session active dans Redis.
    /// </summary>
    public record LogoutRequest
    (
        /// <summary>Refresh token de la session à invalider.</summary>
        [Required(ErrorMessage = "Le refresh token est obligatoire.")]
        string RefreshToken
    );

    /// <summary>
    /// Requête pour mettre à jour les informations d'un utilisateur (Admin).
    /// </summary>
    public record UpdateUserRequest
    (
        [Required(ErrorMessage = "Le prénom est obligatoire.")]
        string FirstName,
        [Required(ErrorMessage = "Le nom est obligatoire.")]
        string LastName,
        [Required(ErrorMessage = "L'identifiant du rôle est obligatoire.")]
        Guid RoleId,
        string? Phone
    );

    /// <summary>
    /// Requête pour mettre à jour le tag RFID d'un utilisateur.
    /// </summary>
    public record UpdateRfidRequest
    (
        [Required(ErrorMessage = "Le tag RFID est obligatoire.")]
        string RFID_Tag
    );

    /// <summary>
    /// Requête pour ajouter un nouveau rôle.
    /// </summary>
    public record AddRoleRequest
    (
        [Required(ErrorMessage = "Le nom du rôle est obligatoire.")]
        string RoleName
    );
}