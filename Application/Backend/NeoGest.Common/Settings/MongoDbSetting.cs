namespace NeoGest.Common.Settings
{
    public class MongoDbSettings
    {
        public string? Host { get; set; }
        public string? Port { get; set; }
        public string? ConnectionString { get; set; }
        
        public string connectionString => !string.IsNullOrEmpty(ConnectionString) 
            ? ConnectionString 
            : $"mongodb://{Host}:{Port}";
    }
}