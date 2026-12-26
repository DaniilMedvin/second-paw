namespace SecondPaw.Api.Staff;

public class StaffUser
{
    public int Id { get; set; }
    public required string Login { get; set; }
    public string PasswordHash { get; set; } = "";
}
