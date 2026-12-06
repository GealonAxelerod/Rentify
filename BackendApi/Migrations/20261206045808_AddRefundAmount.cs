using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rentify_Project_api.Migrations
{
    /// <inheritdoc />
    public partial class AddRefundAmount : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "Amount",
                table: "Refunds",
                type: "decimal(12,3)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Amount",
                table: "Refunds");
        }
    }
}
