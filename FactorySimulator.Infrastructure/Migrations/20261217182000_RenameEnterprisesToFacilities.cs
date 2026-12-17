using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FactorySimulator.Infrastructure.Migrations
{
    public partial class RenameEnterprisesToFacilities : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameTable(name: "Enterprises", newName: "Facilities");
            migrationBuilder.Sql("""
                ALTER TABLE "Facilities" RENAME CONSTRAINT "PK_Enterprises" TO "PK_Facilities";
                """);
            migrationBuilder.RenameColumn("ConnectedEnterpriseIds", "Facilities", "ConnectedFacilityIds");
            migrationBuilder.RenameColumn("EnterpriseId", "Deposits", "FacilityId");
            migrationBuilder.RenameColumn("EnterpriseId", "Warehouses", "FacilityId");

            migrationBuilder.Sql("""
                UPDATE "Constructions"
                SET "ImageKey" = replace("ImageKey", '_enterprise', '_facility')
                WHERE "ImageKey" IN ('mining_enterprise', 'logging_enterprise',
                                     'woodworking_enterprise', 'oil_extraction_enterprise');
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "Constructions"
                SET "ImageKey" = replace("ImageKey", '_facility', '_enterprise')
                WHERE "ImageKey" IN ('mining_facility', 'logging_facility',
                                     'woodworking_facility', 'oil_extraction_facility');
                """);

            migrationBuilder.RenameColumn("FacilityId", "Warehouses", "EnterpriseId");
            migrationBuilder.RenameColumn("FacilityId", "Deposits", "EnterpriseId");
            migrationBuilder.RenameColumn("ConnectedFacilityIds", "Facilities", "ConnectedEnterpriseIds");
            migrationBuilder.Sql("""
                ALTER TABLE "Facilities" RENAME CONSTRAINT "PK_Facilities" TO "PK_Enterprises";
                """);
            migrationBuilder.RenameTable(name: "Facilities", newName: "Enterprises");
        }
    }
}
