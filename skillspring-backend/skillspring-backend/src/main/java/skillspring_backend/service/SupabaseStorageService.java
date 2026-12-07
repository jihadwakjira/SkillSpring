package skillspring_backend.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SupabaseStorageService {
    private final String baseUrl, serviceKey, bucket;
    private final HttpClient client = HttpClient.newHttpClient();
    public SupabaseStorageService(@Value("${app.supabase.url:}") String baseUrl,
            @Value("${app.supabase.service-role-key:}") String serviceKey,
            @Value("${app.supabase.storage-bucket:skillspring-materials}") String bucket) {
        this.baseUrl=baseUrl == null ? "" : baseUrl.replaceAll("/$", "");
        this.serviceKey=serviceKey == null ? "" : serviceKey;
        this.bucket=bucket;
    }
    public StoredFile upload(Long courseId, MultipartFile file) {
        if (baseUrl.isBlank() || serviceKey.isBlank()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "File storage is not configured yet. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the backend.");
        if (file.isEmpty() || file.getSize() > 25L*1024*1024) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a file up to 25 MB.");
        String type=file.getContentType()==null ? "application/octet-stream" : file.getContentType();
        if (!(type.equals("application/pdf") || type.startsWith("video/") || type.startsWith("image/") ||
              type.equals("application/vnd.openxmlformats-officedocument.presentationml.presentation") ||
              type.equals("application/vnd.ms-powerpoint") || type.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
              type.equals("application/msword") || type.equals("text/plain"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Allowed files: PDF, Word, PowerPoint, images, videos and text.");
        }
        String original=file.getOriginalFilename()==null ? "material" : file.getOriginalFilename().replaceAll("[^A-Za-z0-9._-]", "_");
        String path="course-"+courseId+"/"+UUID.randomUUID()+"-"+original;
        try {
            String encoded=java.util.Arrays.stream(path.split("/")).map(s->URLEncoder.encode(s,StandardCharsets.UTF_8).replace("+","%20")).reduce((a,b)->a+"/"+b).orElse(path);
            HttpRequest req=HttpRequest.newBuilder(URI.create(baseUrl+"/storage/v1/object/"+bucket+"/"+encoded))
                    .header("Authorization","Bearer "+serviceKey).header("apikey",serviceKey)
                    .header("Content-Type",type).header("x-upsert","false")
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(file.getBytes())).build();
            HttpResponse<String> response=client.send(req,HttpResponse.BodyHandlers.ofString());
            if(response.statusCode()<200 || response.statusCode()>=300) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Supabase Storage upload failed. Check that the private storage bucket exists and the service key is configured.");
            return new StoredFile(original,path,type);
        } catch (ResponseStatusException e){throw e;} catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Could not upload file to Supabase Storage.");}
    }
    public String createSignedUrl(String path) {
        if (baseUrl.isBlank() || serviceKey.isBlank()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "File storage is not configured.");
        try {
            String encoded=java.util.Arrays.stream(path.split("/"))
                    .map(s->URLEncoder.encode(s,StandardCharsets.UTF_8).replace("+","%20"))
                    .reduce((a,b)->a+"/"+b).orElse(path);
            String body="{\"expiresIn\":3600}";
            HttpRequest req=HttpRequest.newBuilder(URI.create(baseUrl+"/storage/v1/object/sign/"+bucket+"/"+encoded))
                    .header("Authorization","Bearer "+serviceKey).header("apikey",serviceKey)
                    .header("Content-Type","application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            HttpResponse<String> response=client.send(req,HttpResponse.BodyHandlers.ofString());
            if(response.statusCode()<200 || response.statusCode()>=300) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Could not create a secure file link.");
            String marker="\"signedURL\":\"";
            int start=response.body().indexOf(marker);
            if(start<0) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Supabase returned an invalid signed link.");
            start+=marker.length(); int end=response.body().indexOf('\"',start);
            if(end<0) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Supabase returned an invalid signed link.");
            String signed=response.body().substring(start,end).replace("\\/","/");
            return signed.startsWith("http") ? signed : baseUrl+signed;
        } catch(ResponseStatusException e){throw e;} catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Could not create a secure file link.");}
    }
    public record StoredFile(String fileName,String storagePath,String contentType){}
}
