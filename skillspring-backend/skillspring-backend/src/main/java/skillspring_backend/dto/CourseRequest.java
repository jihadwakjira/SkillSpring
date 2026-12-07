package skillspring_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CourseRequest(@NotBlank @Size(max=160) String title,
                            @NotBlank @Size(max=5000) String description,
                            @Size(max=80) String category,
                            boolean published) {}
