using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FactorySimulator.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class renameTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_AutoSellOrder",
                table: "AutoSellOrder");

            migrationBuilder.RenameTable(
                name: "AutoSellOrder",
                newName: "AutoSellOrders");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AutoSellOrders",
                table: "AutoSellOrders",
                column: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_AutoSellOrders",
                table: "AutoSellOrders");

            migrationBuilder.RenameTable(
                name: "AutoSellOrders",
                newName: "AutoSellOrder");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AutoSellOrder",
                table: "AutoSellOrder",
                column: "Id");
        }
    }
}
