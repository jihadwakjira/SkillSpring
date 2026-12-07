package skillspring_backend;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CourseMaterialRepository extends JpaRepository<CourseMaterial, Long> {
    List<CourseMaterial> findByCourseIdOrderByUploadedAtDesc(Long courseId);
    void deleteByCourseId(Long courseId);
}
