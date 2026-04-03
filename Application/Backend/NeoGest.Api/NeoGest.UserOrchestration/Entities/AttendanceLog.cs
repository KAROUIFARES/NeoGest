using System;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDbGenericRepository.Attributes;

namespace NeGesto.UserOrchestration.Entites
{
    [CollectionName("AttendanceLogs")]
    public class AttendanceLog
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

        public string UserId { get; set; } = string.Empty;
        
        public DateTime EntryTime { get; set; }
        
        public DateTime? ExitTime { get; set; }
    }
}
