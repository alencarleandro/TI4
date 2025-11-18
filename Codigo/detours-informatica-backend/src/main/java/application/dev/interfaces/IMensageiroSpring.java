package application.dev.interfaces;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;

public interface IMensageiroSpring {
    default ResponseEntity<Map<String, Object>> successResponse(Map<String, Object> response, String message) {
        response.put("success", true);
        response.put("message", message);
        return ResponseEntity.ok(response);
    }

    default ResponseEntity<Map<String, Object>> errorResponse(Map<String, Object> response, String message) {
        return errorResponse(response, message, HttpStatus.BAD_REQUEST);
    }

    default ResponseEntity<Map<String, Object>> errorResponse(Map<String, Object> response, String message, HttpStatus status) {
        response.put("success", false);
        response.put("message", message);
        return ResponseEntity.status(status).body(response);
    }
}
