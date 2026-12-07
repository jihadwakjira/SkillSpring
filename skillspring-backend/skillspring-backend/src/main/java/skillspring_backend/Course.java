package skillspring_backend;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "courses")
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable=false, length=160) private String title;
    @Column(nullable=false, length=5000) private String description;
    @Column(length=80) private String category;
    @Column(nullable=false) private boolean published;
    @Column(nullable=false) private Instant createdAt = Instant.now();
    public Course() {}
    public Course(String title, String description, String category, boolean published) {
        this.title=title; this.description=description; this.category=category; this.published=published;
    }
    public Long getId(){return id;} public String getTitle(){return title;} public void setTitle(String v){title=v;}
    public String getDescription(){return description;} public void setDescription(String v){description=v;}
    public String getCategory(){return category;} public void setCategory(String v){category=v;}
    public boolean isPublished(){return published;} public void setPublished(boolean v){published=v;}
    public Instant getCreatedAt(){return createdAt;}
}
