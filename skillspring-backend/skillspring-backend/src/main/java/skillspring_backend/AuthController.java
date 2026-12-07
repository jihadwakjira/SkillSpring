package skillspring_backend;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.Valid;
import skillspring_backend.dto.AuthRequest;
import skillspring_backend.dto.AuthResponse;
import skillspring_backend.dto.RegisterRequest;
import skillspring_backend.security.JwtService;

@RestController
@RequestMapping("/api/auth")
@Validated
public class AuthController {
    private final StudentRepository students;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final String adminEmail;
    private final String adminPassword;

    public AuthController(StudentRepository students, PasswordEncoder encoder, JwtService jwt,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword) {
        this.students = students; this.encoder = encoder; this.jwt = jwt;
        this.adminEmail = adminEmail == null ? "" : adminEmail.trim();
        this.adminPassword = adminPassword == null ? "" : adminPassword;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        var existing = students.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            Student student = existing.get();
            if (student.getPasswordHash() != null && !student.getPasswordHash().isBlank()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "Email already registered."));
            }
            // Upgrade an old account that predates password support.
            student.setName(request.name().trim());
            student.setEmail(email);
            student.setPasswordHash(encoder.encode(request.password()));
            students.save(student);
            return ResponseEntity.ok(Map.of("message", "Your existing account has been upgraded. You can now log in."));
        }
        Student student = new Student(request.name().trim(), email);
        student.setPasswordHash(encoder.encode(request.password()));
        students.save(student);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Student registered successfully."));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request) {
        String email = request.email().trim().toLowerCase();
        if (!adminEmail.isBlank() && !adminPassword.isBlank() && email.equalsIgnoreCase(adminEmail)
                && MessageDigest.isEqual(request.password().getBytes(StandardCharsets.UTF_8), adminPassword.getBytes(StandardCharsets.UTF_8))) {
            return ResponseEntity.ok(new AuthResponse(jwt.createToken(email, "ADMIN"), "ADMIN", "Owner", email));
        }
        return students.findByEmailIgnoreCase(email)
                .filter(s -> s.getPasswordHash() != null && encoder.matches(request.password(), s.getPasswordHash()))
                .<ResponseEntity<?>>map(s -> ResponseEntity.ok(new AuthResponse(jwt.createToken(email, "STUDENT"), "STUDENT", s.getName(), email)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Email or password is incorrect. If this is an older account, register again with the same email to activate it.")));
    }

    @GetMapping("/me")
    public Map<String, Object> me(org.springframework.security.core.Authentication auth) {
        String email = auth.getName();
        String role = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")) ? "ADMIN" : "STUDENT";
        String name = role.equals("ADMIN") ? "Owner" : students.findByEmailIgnoreCase(email).map(Student::getName).orElse("Student");
        return Map.of("email", email, "role", role, "name", name);
    }
}
