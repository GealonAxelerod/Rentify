$connStr = "Server=YURICHIEE;Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True;"
$sqlConn = New-Object System.Data.SqlClient.SqlConnection($connStr)
$sqlConn.Open()
$cmd = $sqlConn.CreateCommand()

# List ALL dbo tables with row counts
Write-Host "=== dbo TABLE ROW COUNTS ==="
$cmd.CommandText = "SELECT t.name AS table_name, p.rows AS row_count FROM sys.tables tbl JOIN sys.schemas sch ON tbl.schema_id = sch.schema_id JOIN sys.partitions p ON p.object_id = tbl.object_id AND p.index_id IN (0,1) WHERE sch.name = 'dbo' ORDER BY t.name"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "$($reader['table_name']): $($reader['row_count']) rows" }
$reader.Close()

# List ALL rentify_api tables with row counts
Write-Host "`n=== rentify_api TABLE ROW COUNTS ==="
$cmd.CommandText = "SELECT t.name AS table_name, p.rows AS row_count FROM sys.tables tbl JOIN sys.schemas sch ON tbl.schema_id = sch.schema_id JOIN sys.partitions p ON p.object_id = tbl.object_id AND p.index_id IN (0,1) WHERE sch.name = 'rentify_api' ORDER BY t.name"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "$($reader['table_name']): $($reader['row_count']) rows" }
$reader.Close()

# Check which dbo tables have orphaned data that shouldn't exist per ERD
Write-Host "`n=== ORPHANED dbo TABLES (not in standard ERD) ==="
$standardTables = @("users", "admin_users", "categories", "features", "item_features", "item_images", "item_locations", "items", "locations", "user_addresses", "item_reviews")
$cmd.CommandText = "SELECT t.name FROM sys.tables tbl JOIN sys.schemas sch ON tbl.schema_id = sch.schema_id WHERE sch.name = 'dbo' ORDER BY t.name"
$reader = $cmd.ExecuteReader()
$allTables = @()
while ($reader.Read()) { $allTables += $reader['name'] }
$reader.Close()
foreach ($t in $allTables) {
    if ($standardTables -notcontains $t) {
        Write-Host "  EXTRA: $t"
    }
}

$sqlConn.Close()
Write-Host "`nDone."
