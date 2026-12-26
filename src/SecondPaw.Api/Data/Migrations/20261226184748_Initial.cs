using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SecondPaw.Api.Data.Migrations;

/// <inheritdoc />
public partial class _20261226184748_Initial : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "pets",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                name = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                species = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                sex = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                size = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                birth_date = table.Column<DateOnly>(type: "date", nullable: false),
                good_with_kids = table.Column<bool>(type: "boolean", nullable: false),
                good_with_dogs = table.Column<bool>(type: "boolean", nullable: false),
                good_with_cats = table.Column<bool>(type: "boolean", nullable: false),
                summary = table.Column<string>(type: "character varying(140)", maxLength: 140, nullable: false),
                story = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                care = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                status = table.Column<int>(type: "integer", nullable: false),
                created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_pets", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "staff",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                login = table.Column<string>(type: "text", nullable: false),
                password_hash = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_staff", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "photos",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                pet_id = table.Column<int>(type: "integer", nullable: false),
                file_name = table.Column<string>(type: "text", nullable: false),
                position = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_photos", x => x.id);
                table.ForeignKey(
                    name: "fk_photos_pets_pet_id",
                    column: x => x.pet_id,
                    principalTable: "pets",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "requests",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                pet_id = table.Column<int>(type: "integer", nullable: false),
                name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                phone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                email = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                housing = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                has_kids = table.Column<bool>(type: "boolean", nullable: false),
                has_pets = table.Column<bool>(type: "boolean", nullable: false),
                about = table.Column<string>(type: "character varying(1500)", maxLength: 1500, nullable: false),
                status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_requests", x => x.id);
                table.ForeignKey(
                    name: "fk_requests_pets_pet_id",
                    column: x => x.pet_id,
                    principalTable: "pets",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "ix_photos_pet_id",
            table: "photos",
            column: "pet_id");

        migrationBuilder.CreateIndex(
            name: "ix_requests_pet_id",
            table: "requests",
            column: "pet_id");

        migrationBuilder.CreateIndex(
            name: "ix_staff_login",
            table: "staff",
            column: "login",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "photos");

        migrationBuilder.DropTable(
            name: "requests");

        migrationBuilder.DropTable(
            name: "staff");

        migrationBuilder.DropTable(
            name: "pets");
    }
}
