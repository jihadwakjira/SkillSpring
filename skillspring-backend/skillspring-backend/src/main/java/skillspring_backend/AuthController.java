@GetMapping("/me")
public ResponseEntity<?> me(
        org.springframework.security.core.Authentication auth) {

    if (auth == null
            || !auth.isAuthenticated()
            || auth instanceof org.springframework.security.authentication.AnonymousAuthenticationToken) {

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Authentication required. Please log in."));
    }

    String email = auth.getName();

    String role = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))
            ? "ADMIN" : "STUDENT";

    String name = role.equals("ADMIN")
            ? "Owner"
            : students.findByEmailIgnoreCase(email)
                    .map(Student::getName)
                    .orElse("Student");

    return ResponseEntity.ok(
            Map.of("email", email, "role", role, "name", name));
}