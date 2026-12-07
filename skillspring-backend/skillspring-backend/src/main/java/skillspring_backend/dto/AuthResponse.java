package skillspring_backend.dto;

public record AuthResponse(String token, String role, String name, String email) {}
