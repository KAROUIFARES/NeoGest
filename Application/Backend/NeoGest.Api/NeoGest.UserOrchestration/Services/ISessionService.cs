namespace NeoGest.UserOrchestration.Services
{
    // ============================================================
    //  Interface ISessionService — NeoGest.UserOrchestration
    //  Définit le contrat pour la gestion des sessions utilisateur
    //  stockées dans Redis (création, lecture, suppression).
    // ============================================================

    /// <summary>
    /// Représente les données d'une session utilisateur active.
    /// Stockées dans Redis sous la clé "session:{userId}:{refreshToken}".
    /// </summary>
    public record SessionData
    (
        /// <summary>Identifiant de l'utilisateur propriétaire de cette session.</summary>
        string UserId,

        /// <summary>Le refresh token associé à cette session.</summary>
        string RefreshToken,

        /// <summary>Informations sur l'appareil/navigateur de l'utilisateur (IP, User-Agent).</summary>
        string DeviceInfo,

        /// <summary>Date/heure de création de la session (UTC).</summary>
        DateTime CreatedAt,

        /// <summary>Date/heure d'expiration de la session (UTC).</summary>
        DateTime ExpiresAt
    );

    /// <summary>
    /// Service responsable de la gestion du cycle de vie des sessions utilisateur
    /// dans Redis. Permet de créer, lire et invalider des sessions.
    /// </summary>
    public interface ISessionService
    {
        /// <summary>
        /// Crée et stocke une nouvelle session utilisateur dans Redis.
        /// La clé Redis est "session:{userId}:{refreshToken}" avec un TTL automatique.
        /// </summary>
        /// <param name="userId">Identifiant de l'utilisateur.</param>
        /// <param name="refreshToken">Refresh token associé à la session.</param>
        /// <param name="deviceInfo">Informations de l'appareil (IP, User-Agent).</param>
        /// <param name="expiresAt">Date d'expiration de la session.</param>
        Task CreateSessionAsync(string userId, string refreshToken, string deviceInfo, DateTime expiresAt);

        /// <summary>
        /// Récupère les données d'une session active depuis Redis.
        /// </summary>
        /// <param name="userId">Identifiant de l'utilisateur.</param>
        /// <param name="refreshToken">Refresh token de la session à récupérer.</param>
        /// <returns>Les données de session si elle existe et n'est pas expirée, null sinon.</returns>
        Task<SessionData?> GetSessionAsync(string userId, string refreshToken);

        /// <summary>
        /// Invalide (supprime) une session spécifique de Redis.
        /// Utilisé lors d'un logout ciblé sur un seul appareil.
        /// </summary>
        /// <param name="userId">Identifiant de l'utilisateur.</param>
        /// <param name="refreshToken">Refresh token de la session à invalider.</param>
        Task InvalidateSessionAsync(string userId, string refreshToken);
    }
}
