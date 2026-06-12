package com.internship.tool.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import java.util.Map;

@Service
public class AiServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AiServiceClient.class);

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AiServiceClient(@Value("${ai.service.url:http://localhost:5000}") String aiServiceUrl) {
        this.aiServiceUrl = aiServiceUrl;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(30000);
        this.restTemplate = new RestTemplate(factory);
    }

    public String describe(Map<String, Object> healthData) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(healthData, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(
                aiServiceUrl + "/describe", request, Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Object desc = response.getBody().get("description");
                return desc != null ? desc.toString() : null;
            }
        } catch (Exception e) {
            log.error("AI describe call failed: {}", e.getMessage());
        }
        return null;
    }

    public String recommend(Map<String, Object> healthData) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(healthData, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(
                aiServiceUrl + "/recommend", request, Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Object recs = response.getBody().get("recommendations");
                return recs != null ? recs.toString() : null;
            }
        } catch (Exception e) {
            log.error("AI recommend call failed: {}", e.getMessage());
        }
        return null;
    }

    public String generateReport(Map<String, Object> healthData) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(healthData, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(
                aiServiceUrl + "/generate-report", request, Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Object report = response.getBody().get("report");
                return report != null ? report.toString() : null;
            }
        } catch (Exception e) {
            log.error("AI generate-report call failed: {}", e.getMessage());
        }
        return null;
    }
}