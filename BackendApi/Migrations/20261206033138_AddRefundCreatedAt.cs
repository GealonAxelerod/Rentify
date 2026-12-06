using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rentify_Project_api.Migrations
{
    /// <inheritdoc />
    public partial class AddRefundCreatedAt : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Refunds",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Title",
                table: "Listings",
                type: "nvarchar(max)",
                nullable: true);

            // Backfill any pre-existing refund rows so the admin UI's
            // "Submitted: {createdAt}" doesn't show 01/01/0001.
            migrationBuilder.Sql("UPDATE [Refunds] SET [CreatedAt] = GETDATE();");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Refunds");

            migrationBuilder.DropColumn(
                name: "Title",
                table: "Listings");
        }
    }
}
