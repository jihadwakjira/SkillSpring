
package skillspring_backend;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AnonymousAuthenticationToken;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final StudentRepository students;

    public AuthController(StudentRepository students) {
        this.students = students;
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {

        if (auth == null
                || !auth.isAuthenticated()
                || auth instanceof AnonymousAuthenticationToken) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Authentication required. Please log in."
                    ));
        }

        String email = auth.getName();

        String role = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))
                ? "ADMIN" : "STUDENT";

        String name;

        if (role.equals("ADMIN")) {
            name = "Owner";
        } else {
            name = students.findByEmailIgnoreCase(email)
                    .map(Student::getName)
                    .orElse("Student");
        }

        return ResponseEntity.ok(
                Map.of(
                        "email", email,
                        "role", role,
                        "name", name
                )
        );
    }
}
