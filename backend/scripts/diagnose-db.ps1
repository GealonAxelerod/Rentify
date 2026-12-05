$connStr = "Server=YURICHIEE;Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True;"
$sqlConn = New-Object System.Data.SqlClient.SqlConnection($connStr)
$sqlConn.Open()
$cmd = $sqlConn.CreateCommand()

# 1. List all users
Write-Host "=== USERS ==="
$cmd.CommandText = "SELECT id, full_name, email, status, role FROM dbo.users ORDER BY id"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "$($reader['id']) | $($reader['full_name']) | $($reader['email']) | $($reader['status']) | $($reader['role'])" }
$reader.Close()

# 2. Count items
Write-Host "`n=== ITEMS COUNT ==="
$cmd.CommandText = "SELECT COUNT(*) as cnt FROM dbo.items"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "items: $($reader['cnt'])" }
$reader.Close()

# 3. List items (first 10)
Write-Host "`n=== FIRST 10 ITEMS ==="
$cmd.CommandText = "SELECT TOP 10 id, title, price, status FROM dbo.items ORDER BY id"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "$($reader['id']) | $($reader['title']) | $($reader['price']) | $($reader['status'])" }
$reader.Close()

# 4. Check dbo.columns for new columns
Write-Host "`n=== dbo.items COLUMNS ==="
$cmd.CommandText = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'items' ORDER BY ORDINAL_POSITION"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "  $($reader['COLUMN_NAME'])" }
$reader.Close()

Write-Host "`n=== dbo.users COLUMNS ==="
$cmd.CommandText = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'users' ORDER BY ORDINAL_POSITION"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "  $($reader['COLUMN_NAME'])" }
$reader.Close()

# 5. Check rentify_api columns
Write-Host "`n=== rentify_api.customer_credentials COLUMNS ==="
$cmd.CommandText = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'rentify_api' AND TABLE_NAME = 'customer_credentials' ORDER BY ORDINAL_POSITION"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "  $($reader['COLUMN_NAME'])" }
$reader.Close()

# 6. Count CustomerCredentials
Write-Host "`n=== CUSTOMER_CREDENTIALS COUNT ==="
$cmd.CommandText = "SELECT COUNT(*) as cnt FROM rentify_api.customer_credentials"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "credentials: $($reader['cnt'])" }
$reader.Close()

# 7. Show existing credentials emails
Write-Host "`n=== EXISTING CREDENTIALS ==="
$cmd.CommandText = "SELECT cc.email, u.full_name, u.status FROM rentify_api.customer_credentials cc JOIN dbo.users u ON cc.user_id = u.id ORDER BY cc.id"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "$($reader['email']) | $($reader['full_name']) | $($reader['status'])" }
$reader.Close()

# 8. Check __EFMigrationsHistory in both schemas
Write-Host "`n=== EF MIGRATIONS (rentify_api schema) ==="
$cmd.CommandText = "SELECT MigrationId FROM rentify_api.__EFMigrationsHistory ORDER BY DateApplied DESC"
$reader = $cmd.ExecuteReader()
while ($reader.Read()) { Write-Host "  $($reader['MigrationId'])" }
$reader.Close()

Write-Host "`n=== EF MIGRATIONS (dbo schema) ==="
$cmd.CommandText = "SELECT MigrationId FROM dbo.__EFMigrationsHistory ORDER BY DateApplied DESC"
$reader = $cmd.ExecuteReader()
if ($reader.HasRows) { while ($reader.Read()) { Write-Host "  $($reader['MigrationId'])" } } else { Write-Host "  (none)" }
$reader.Close()

$sqlConn.Close()
Write-Host "`nDone."
