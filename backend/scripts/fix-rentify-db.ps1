$connStr = "Server=YURICHIEE;Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True;"
$conn = New-Object System.Data.SqlClient.SqlConnection($connStr)
$conn.Open()

$queries = @'
-- 1. Ensure status column on items
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='dbo' AND TABLE_NAME='items' AND COLUMN_NAME='status')
    ALTER TABLE dbo.items ADD status NVARCHAR(32) NOT NULL DEFAULT N'active';
UPDATE dbo.items SET [status]=N'active' WHERE ISNULL([status],N'')='';
PRINT 'OK items.status done';

-- 2. Ensure role column on users
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='dbo' AND TABLE_NAME='users' AND COLUMN_NAME='role')
    ALTER TABLE dbo.users ADD role NVARCHAR(20) NOT NULL DEFAULT N'user';
UPDATE dbo.users SET [role]=N'user' WHERE ISNULL([role],N'')='';
PRINT 'OK users.role done';

-- 3. Add reviewer_id on item_reviews if missing
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='dbo' AND TABLE_NAME='item_reviews' AND COLUMN_NAME='reviewer_id')
    ALTER TABLE dbo.item_reviews ADD reviewer_id INT NULL;
UPDATE dbo.item_reviews SET reviewer_id = id WHERE reviewer_id IS NULL AND id IS NOT NULL;
PRINT 'OK item_reviews.reviewer_id done';

-- 4. Seed catalog items
INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'Canon EOS R5 Mirrorless Camera', N'Professional mirrorless camera body only, 45MP full-frame sensor', 250000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'Canon EOS R5 Mirrorless Camera');

INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'DJI Mini 3 Pro Drone', N'Lightweight foldable drone with 4K HDR video and obstacle sensing', 850000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'DJI Mini 3 Pro Drone');

INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'Sony A7 IV Kit with Lens', N'Complete vlogging kit with 28-70mm lens included', 450000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'Sony A7 IV Kit with Lens');

INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'Samsung Galaxy S24 Ultra', N'Latest flagship smartphone, 256GB, S Pen included', 150000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'Samsung Galaxy S24 Ultra');

INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'MacBook Pro 14 inch M3 Pro', N'Space Black, 18GB RAM, 512GB SSD, ideal for creative work', 500000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'MacBook Pro 14 inch M3 Pro');

INSERT INTO dbo.items (title, description, price, price_period, is_featured, is_active, status, category_id, created_at, updated_at)
SELECT N'GoPro HERO 12 Black Bundle', N'Action camera bundle with waterproof case and accessories', 120000, N'day', 0, 1, N'active', 1, GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.items WHERE title=N'GoPro HERO 12 Black Bundle');
PRINT 'OK items seeded';

-- 5. Insert default admin if not exists (use column names that actually exist)
INSERT INTO dbo.admin_users (full_name, email, password_hash, status, role, created_at, updated_at)
SELECT N'System Admin', N'admin@rentify.local', N'', N'active', N'admin', GETUTCDATE(), GETUTCDATE()
WHERE NOT EXISTS (SELECT 1 FROM dbo.admin_users WHERE email=N'admin@rentify.local');
PRINT 'OK admin inserted or skipped';

-- 6. Drop orphaned dbo tables (not in ERD spec)
DROP TABLE IF EXISTS dbo.item_availability;
DROP TABLE IF EXISTS dbo.messages;
DROP TABLE IF EXISTS dbo.notifications;
DROP TABLE IF EXISTS dbo.rental_complaints;
DROP TABLE IF EXISTS dbo.rental_extensions;
DROP TABLE IF EXISTS dbo.rental_insurance;
DROP TABLE IF EXISTS dbo.rental_order_status_history;
DROP TABLE IF EXISTS dbo.rental_orders;
DROP TABLE IF EXISTS dbo.rental_payments;
DROP TABLE IF EXISTS dbo.rental_reviews;
DROP TABLE IF EXISTS dbo.user_favorites;
DROP TABLE IF EXISTS dbo.user_login_activity;
DROP TABLE IF EXISTS dbo.user_preferences;
DROP TABLE IF EXISTS dbo.__EFMigrationsHistory;
PRINT 'OK orphaned tables cleaned';

-- 7. Summary
SELECT 'items' AS tbl, COUNT(*) AS cnt FROM dbo.items
UNION ALL SELECT 'users', COUNT(*) FROM dbo.users
UNION ALL SELECT 'admin_users', COUNT(*) FROM dbo.admin_users
UNION ALL SELECT 'customer_credentials', COUNT(*) FROM rentify_api.customer_credentials;
PRINT 'DONE';
'@

# Write SQL to temp file, execute via a tiny dotnet exec
$sqlFile = "$env:TEMP\fix-rentify-db.sql"
[System.IO.File]::WriteAllText($sqlFile, $queries, [System.Text.Encoding]::UTF8)

# Use SQL Server client library via inline C# approach
$csharpCode = @"
using System;
using System.Data.SqlClient;
using System.IO;
class P {
    static void Main() {
        var cs = "Server=YURICHIEE;Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True;";
        var sql = File.ReadAllText("$sqlFile");
        using var c = new SqlConnection(cs);
        c.Open();
        using var cmd = new SqlCommand(sql, c);
        cmd.CommandTimeout = 60;
        using var r = cmd.ExecuteReader();
        bool hasRows = true;
        while (hasRows) {
            if (r.HasRows) {
                int colCount = r.FieldCount;
                var cols = new string[colCount];
                for (int i=0;i<colCount;i++) cols[i]=r.GetName(i);
                Console.WriteLine(string.Join(" | ", cols));
                while (r.Read()) {
                    var vals = new string[colCount];
                    for (int i=0;i<colCount;i++) vals[i]=r.GetValue(i).ToString();
                    Console.WriteLine(string.Join(" | ", vals));
                }
            } else {
                // non-query: print rows affected
                Console.WriteLine($"ROWS_AFFECTED:{r.RecordsAffected}");
            }
            hasRows = r.NextResult();
        }
        Console.WriteLine("SCRIPT_COMPLETE");
    }
}
"@

$cscPath = (Get-Command csc.exe -ErrorAction SilentlyContinue).Source
if (-not $cscPath) {
    $cscPath = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
}
$exePath = "$env:TEMP\FixDbFix.exe"
& $cscPath /target:exe /out:$exePath /r:System.Data.dll @"
using System;
using System.Data.SqlClient;
using System.IO;
class P {
    static void Main() {
        var cs = "Server=YURICHIEE;Database=RentifyDB;Trusted_Connection=True;TrustServerCertificate=True;";
        var sql = File.ReadAllText("$sqlFile");
        using var c = new SqlConnection(cs);
        c.Open();
        using var cmd = new SqlCommand(sql, c);
        cmd.CommandTimeout = 60;
        bool more = true;
        while (more) {
            using var r = cmd.ExecuteReader(System.Data.CommandBehavior.CloseConnection);
            if (r.HasRows) {
                int n = r.FieldCount;
                var cols = new string[n];
                for (int i=0;i<n;i++) cols[i]=r.GetName(i);
                Console.WriteLine(string.Join(" | ", cols));
                while (r.Read()) {
                    var vals = new string[n];
                    for (int i=0;i<n;i++) vals[i]=r.IsDBNull(i)?"":r.GetValue(i).ToString();
                    Console.WriteLine(string.Join(" | ", vals));
                }
            } else {
                Console.WriteLine("ROWS:" + r.RecordsAffected);
            }
            more = r.NextResult();
        }
        Console.WriteLine("SCRIPT_COMPLETE");
    }
}
"@ 2>&1

if ($LASTEXITCODE -ne 0) { Write-Host "CSC FAILED"; exit 1 }
& $exePath 2>&1
$conn.Close()
