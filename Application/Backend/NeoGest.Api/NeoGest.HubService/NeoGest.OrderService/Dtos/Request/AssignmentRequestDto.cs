using System;

namespace NeoGest.OrderService.Dtos.Request
{
    public class AssignmentRequestDto
    {
        public Guid AgentId { get; set; }
        public string AgentName { get; set; } = string.Empty;
        public string? Remark { get; set; }
    }
}
