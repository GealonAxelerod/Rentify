using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rentify_Project_api.Migrations
{
    /// <inheritdoc />
    public partial class AddReviewRentalIdAndMessage : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Message",
                table: "Reviews",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RentalId",
                table: "Reviews",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_RentalId_ReviewerId",
                table: "Reviews",
                columns: new[] { "RentalId", "ReviewerId" });

            migrationBuilder.AddForeignKey(
                name: "FK_Reviews_Rentals_RentalId",
                table: "Reviews",
                column: "RentalId",
                principalTable: "Rentals",
                principalColumn: "RentalId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Reviews_Rentals_RentalId",
                table: "Reviews");

            migrationBuilder.DropIndex(
                name: "IX_Reviews_RentalId_ReviewerId",
                table: "Reviews");

            migrationBuilder.DropColumn(
                name: "Message",
                table: "Reviews");

            migrationBuilder.DropColumn(
                name: "RentalId",
                table: "Reviews");
        }
    }
}
