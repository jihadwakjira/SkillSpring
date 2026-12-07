package skillspring_backend;

import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final StudentRepository students;
    public AdminController(StudentRepository students){this.students=students;}
    @GetMapping("/students")
    public List<StudentView> students(){return students.findAll().stream().map(s->new StudentView(s.getId(),s.getName(),s.getEmail())).toList();}
    @GetMapping(value="/students.csv", produces="text/csv")
    public ResponseEntity<byte[]> csv(){
        StringBuilder out=new StringBuilder("id,name,email\r\n");
        for(Student s:students.findAll()) out.append(s.getId()).append(',').append(csv(s.getName())).append(',').append(csv(s.getEmail())).append("\r\n");
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=skillspring-students.csv")
                .contentType(new MediaType("text","csv",StandardCharsets.UTF_8)).body(out.toString().getBytes(StandardCharsets.UTF_8));
    }
    private String csv(String value){String v=value==null?"":value; if(!v.isEmpty() && "=+-@\t\r".indexOf(v.charAt(0))>=0) v="\'"+v; v=v.replace("\"","\"\""); return "\""+v+"\"";}
    public record StudentView(Long id,String name,String email){}
}
