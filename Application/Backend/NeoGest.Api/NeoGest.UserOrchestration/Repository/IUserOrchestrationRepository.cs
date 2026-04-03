using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using NeGest.UserOrchestration.Dto.Response;
using NeGesto.UserOrchestration.Dtos;

namespace NeoGest.User.UserOrchestration.Repository
{
    public interface IUserOrchestrationRepository
    {
        // Utils / Auth
        Task<AuthResponseDto?> LoginAsync(UserLoginRequest loginRequest, string deviceInfo);
        Task<MessageResponseDto> LogoutAsync(string userId, string token, string refreshToken);
        
        // User CRUD / Management
        Task<ApiResponseObject> AddUserResponseAsync(AddUserRequest req);
        Task<UserViewDto?> GetUserByIdAsync(Guid userId);
        Task<IEnumerable<UserViewDto>> GetAllUsersAsync();
        Task<IEnumerable<UserViewDto>> GetUsersByRoleAsync(string roleName);
        Task<ApiResponseObject> UpdateUserAsync(Guid userId, UpdateUserRequest req);
        Task<ApiResponseObject> ToggleUserStatusAsync(Guid userId, bool canLogin);
        Task<ApiResponseObject> UpdateUserRfidTagAsync(Guid userId, string newRfidTag);
        Task<ApiResponseObject> UpdateThemeAsync(Guid userId, string themeMode);
        Task<ApiResponseObject> AdminChangePasswordAsync(Guid userId, AdminChangePasswordRequest req);
        
        // Roles
        Task<IEnumerable<RoleDto>> GetAllRolesAsync();
        Task<ApiResponseObject> AddRoleAsync(AddRoleRequest req);
        Task<ApiResponseObject> ToggleRoleStatusAsync(string roleName, bool isEnabled);

        // SGP Pointage
        Task<MessageResponseDto> ProcessRfidScanAsync(string rfidTag);
        Task<ApiResponseObject> AssignRfidTagAsync(Guid userId, string rfidTag);
        Task<IEnumerable<NeGesto.UserOrchestration.Entites.AttendanceLog>> GetUserAttendanceAsync(Guid userId);
    }
}