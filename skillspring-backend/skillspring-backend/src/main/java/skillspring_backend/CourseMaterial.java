package skillspring_backend;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="course_materials")
public class CourseMaterial {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="course_id") private Course course;
    @Column(nullable=false) private String fileName;
    @Column(nullable=false, length=1000) private String storagePath;
    @Column(length=120) private String contentType;
    @Column(nullable=false) private Instant uploadedAt=Instant.now();
    public CourseMaterial(){}
    public CourseMaterial(Course c,String name,String path,String type){course=c;fileName=name;storagePath=path;contentType=type;}
    public Long getId(){return id;} public Course getCourse(){return course;} public String getFileName(){return fileName;}
    public String getStoragePath(){return storagePath;} public String getContentType(){return contentType;} public Instant getUploadedAt(){return uploadedAt;}
}
