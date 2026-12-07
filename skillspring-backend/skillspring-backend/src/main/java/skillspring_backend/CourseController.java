package skillspring_backend;

import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.Valid;
import skillspring_backend.dto.CourseRequest;
import skillspring_backend.service.SupabaseStorageService;

@RestController
@RequestMapping("/api")
@Validated
public class CourseController {
    private final CourseRepository courses; private final CourseMaterialRepository materials; private final SupabaseStorageService storage;
    public CourseController(CourseRepository courses, CourseMaterialRepository materials, SupabaseStorageService storage){this.courses=courses;this.materials=materials;this.storage=storage;}

    @GetMapping("/courses")
    public List<CourseView> published(){return courses.findByPublishedTrueOrderByCreatedAtDesc().stream().map(this::view).toList();}

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseView> course(@PathVariable Long id){return courses.findById(id).filter(Course::isPublished).map(c->ResponseEntity.ok(view(c))).orElse(ResponseEntity.<CourseView>notFound().build());}

    @GetMapping("/courses/{id}/materials")
    public ResponseEntity<?> publicMaterials(@PathVariable Long id){
        if(courses.findById(id).filter(Course::isPublished).isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(materials.findByCourseIdOrderByUploadedAtDesc(id).stream().map(this::materialView).toList());
    }

    @GetMapping("/admin/courses")
    public List<CourseView> all(){return courses.findAll().stream().map(this::view).toList();}

    @PostMapping("/admin/courses")
    public CourseView create(@Valid @RequestBody CourseRequest r){return view(courses.save(new Course(r.title().trim(),r.description().trim(),r.category(),r.published())));}

    @PutMapping("/admin/courses/{id}")
    public ResponseEntity<CourseView> update(@PathVariable Long id,@Valid @RequestBody CourseRequest r){return courses.findById(id).map(c->{c.setTitle(r.title().trim());c.setDescription(r.description().trim());c.setCategory(r.category());c.setPublished(r.published());return ResponseEntity.ok(view(courses.save(c)));}).orElse(ResponseEntity.<CourseView>notFound().build());}

    @DeleteMapping("/admin/courses/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){if(!courses.existsById(id))return ResponseEntity.notFound().build();materials.deleteByCourseId(id);courses.deleteById(id);return ResponseEntity.noContent().build();}

    @PostMapping(value="/admin/courses/{id}/materials", consumes="multipart/form-data")
    public ResponseEntity<?> upload(@PathVariable Long id,@RequestParam("file") MultipartFile file){
        Course course=courses.findById(id).orElse(null); if(course==null)return ResponseEntity.notFound().build();
        var saved=storage.upload(id,file); var material=materials.save(new CourseMaterial(course,saved.fileName(),saved.storagePath(),saved.contentType()));
        return ResponseEntity.ok(materialView(material));
    }

    private CourseView view(Course c){return new CourseView(c.getId(),c.getTitle(),c.getDescription(),c.getCategory(),c.isPublished(),materials.findByCourseIdOrderByUploadedAtDesc(c.getId()).stream().map(this::materialView).toList());}
    private MaterialView materialView(CourseMaterial m){return new MaterialView(m.getId(),m.getFileName(),storage.createSignedUrl(m.getStoragePath()),m.getContentType());}
    public record CourseView(Long id,String title,String description,String category,boolean published,List<MaterialView> materials){}
    public record MaterialView(Long id,String fileName,String url,String contentType){}
}
