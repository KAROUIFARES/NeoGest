using System;
using System.ComponentModel.DataAnnotations;

namespace NeGest.UserOrchestration.Dto.Response
{
    public record UserViewDto(
        Guid Id,
        string FirstName,
        string LastName,
        bool CanLogin,
        bool IsClockedIn,
        string? Email,
        string? Phone,
        string Role,
        Guid RoleId,
        string? UserName,
        string ThemeMode,
        string? RfidTag
    );

    public record ApiResponseObject(UserViewDto? User, string Message, bool Status);

    public record AuthResponseDto(
        string AccessToken,
        string RefreshToken,
        DateTime ExpiresAt,
        string TokenType,
        UserViewDto User
    );

    public record MessageResponseDto(string Message, bool Status);

    public record RoleDto(Guid Id, string Name, bool IsEnabled);
}