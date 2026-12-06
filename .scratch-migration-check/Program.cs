using Microsoft.Data.SqlClient;

const string connStr = "Server=YURICHIEE;Database=Rentify_DB;Trusted_Connection=True;TrustServerCertificate=True";
await using var conn = new SqlConnection(connStr);
await conn.OpenAsync();

Console.WriteLine("══ TABLES & COLUMNS ══");
using (var colCmd = new SqlCommand(@"
SELECT t.TABLE_NAME, c.COLUMN_NAME, c.DATA_TYPE,
       c.CHARACTER_MAXIMUM_LENGTH, c.NUMERIC_PRECISION, c.NUMERIC_SCALE,
       c.IS_NULLABLE
FROM INFORMATION_SCHEMA.TABLES t
JOIN INFORMATION_SCHEMA.COLUMNS c ON c.TABLE_NAME = t.TABLE_NAME AND c.TABLE_SCHEMA = t.TABLE_SCHEMA
WHERE t.TABLE_TYPE = 'BASE TABLE'
ORDER BY t.TABLE_NAME, c.ORDINAL_POSITION", conn))
{
    await using var cr = await colCmd.ExecuteReaderAsync();
    string? curTable = null;
    while (await cr.ReadAsync())
    {
        var table = cr.GetString(0);
        if (table != curTable)
        {
            Console.WriteLine();
            Console.WriteLine($"── {table} ──");
            curTable = table;
        }
        var name = cr.GetString(1);
        var type = cr.GetString(2);
        var maxLen = cr.IsDBNull(3) ? 0 : Convert.ToInt32(cr.GetValue(3));
        var numPrec = cr.IsDBNull(4) ? 0 : Convert.ToInt32(cr.GetValue(4));
        var numScale = cr.IsDBNull(5) ? 0 : Convert.ToInt32(cr.GetValue(5));
        var nullable = cr.GetString(6) == "YES";

        var typeStr = type switch
        {
            "int" or "bit" or "date" or "datetime2" => type,
            "decimal" => $"decimal({numPrec},{numScale})",
            _ => $"nvarchar({(maxLen == -1 ? "max" : maxLen.ToString())})"
        };
        Console.WriteLine($"   {name,-28} {typeStr,-18} {(nullable ? "NULLABLE" : "NOT NULL")}");
    }
}

Console.WriteLine();
Console.WriteLine("══ PRIMARY KEYS ══");
using (var pkCmd = new SqlCommand(@"
SELECT tc.TABLE_NAME, kcu.COLUMN_NAME
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
  ON kcu.CONSTRAINT_NAME = tc.CONSTRAINT_NAME AND kcu.TABLE_NAME = tc.TABLE_NAME AND kcu.TABLE_SCHEMA = tc.TABLE_SCHEMA
WHERE tc.CONSTRAINT_TYPE = 'PRIMARY KEY'
ORDER BY tc.TABLE_NAME, kcu.ORDINAL_POSITION", conn))
{
    await using var pr = await pkCmd.ExecuteReaderAsync();
    while (await pr.ReadAsync())
        Console.WriteLine($"   {pr.GetString(0)}  ←  PK({pr.GetString(1)})");
}

Console.WriteLine();
Console.WriteLine("══ FOREIGN KEYS ══");
using (var fkCmd = new SqlCommand(@"
SELECT tc.TABLE_NAME, fku.COLUMN_NAME,
       uc.TABLE_NAME + '.' + uku.COLUMN_NAME
FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc
JOIN INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc ON tc.CONSTRAINT_NAME = rc.CONSTRAINT_NAME AND tc.CONSTRAINT_TYPE = 'FOREIGN KEY'
JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE fku
  ON fku.CONSTRAINT_NAME = tc.CONSTRAINT_NAME AND fku.TABLE_NAME = tc.TABLE_NAME
JOIN INFORMATION_SCHEMA.TABLE_CONSTRAINTS uc ON uc.CONSTRAINT_NAME = rc.UNIQUE_CONSTRAINT_NAME AND uc.CONSTRAINT_TYPE = 'PRIMARY KEY'
JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE uku
  ON uku.CONSTRAINT_NAME = uc.CONSTRAINT_NAME AND uku.TABLE_NAME = uc.TABLE_NAME
ORDER BY tc.TABLE_NAME", conn))
{
    await using var fr = await fkCmd.ExecuteReaderAsync();
    while (await fr.ReadAsync())
        Console.WriteLine($"   {fr.GetString(0)}.{fr.GetString(1)}  →  {fr.GetString(2)}");
}

Console.WriteLine();
Console.WriteLine("Done.");
