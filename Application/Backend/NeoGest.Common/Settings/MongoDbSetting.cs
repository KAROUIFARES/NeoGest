namespace NeoGest.Common.Settings
{
    public class MongoDbSettings
    {
        public string? Host{get;set;}
        public string? Port{get;set;}
        public string connectionString=>$"mongodb://{Host}:{Port}";
    }
}