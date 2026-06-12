package com.internship.tool.service;

import com.internship.tool.entity.HealthRecord;
import com.internship.tool.exception.ResourceNotFoundException;
import com.internship.tool.repository.HealthRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class HealthRecordService {

    private final HealthRecordRepository repository;
    private final AiServiceClient aiServiceClient;

    public Page<HealthRecord> findAll(Pageable pageable) {
        return repository.findByDeletedAtIsNull(pageable);
    }

    public HealthRecord findById(Long id) {
        return repository.findByIdAndDeletedAtIsNull(id)
            .orElseThrow(() -> new ResourceNotFoundException("HealthRecord", id));
    }

    public Page<HealthRecord> search(String query, Pageable pageable) {
        return repository.findByTitleContainingIgnoreCaseAndDeletedAtIsNull(query, pageable);
    }

    public List<HealthRecord> findAllForExport() {
        return repository.findByDeletedAtIsNull();
    }

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", repository.countByDeletedAtIsNull());
        stats.put("active",
            repository.countByStatusAndDeletedAtIsNull("EXCELLENT")
          + repository.countByStatusAndDeletedAtIsNull("GOOD")
          + repository.countByStatusAndDeletedAtIsNull("FAIR")
          + repository.countByStatusAndDeletedAtIsNull("POOR")
          + repository.countByStatusAndDeletedAtIsNull("ACTIVE"));
        stats.put("avgScore", repository.findAverageHealthScore());
        return stats;
    }

    @Transactional
    public HealthRecord create(HealthRecord record) {
        record.setHealthScore(calculateScore(record));
        updateStatus(record);
        HealthRecord saved = repository.save(record);
        enrichWithAiAsync(saved.getId());
        return saved;
    }

    @Transactional
    public HealthRecord update(Long id, HealthRecord updated) {
        HealthRecord existing = findById(id);
        existing.setTitle(updated.getTitle());
        existing.setAge(updated.getAge());
        existing.setBmi(updated.getBmi());
        existing.setBloodPressureSystolic(updated.getBloodPressureSystolic());
        existing.setBloodPressureDiastolic(updated.getBloodPressureDiastolic());
        existing.setCholesterol(updated.getCholesterol());
        existing.setBloodSugar(updated.getBloodSugar());
        existing.setExerciseHoursPerWeek(updated.getExerciseHoursPerWeek());
        existing.setSleepHoursPerDay(updated.getSleepHoursPerDay());
        existing.setSmoking(updated.getSmoking());
        existing.setAlcoholUnitsPerWeek(updated.getAlcoholUnitsPerWeek());
        existing.setStressLevel(updated.getStressLevel());
        existing.setHealthScore(calculateScore(existing));
        updateStatus(existing);
        return repository.save(existing);
    }

    @Transactional
    public void softDelete(Long id) {
        HealthRecord record = findById(id);
        record.setDeletedAt(LocalDateTime.now());
        record.setStatus("DELETED");
        repository.save(record);
    }

    @Async
    public void enrichWithAiAsync(Long recordId) {
        try {
            Thread.sleep(500);
            HealthRecord record = repository.findByIdAndDeletedAtIsNull(recordId).orElse(null);
            if (record == null) return;
            String description = aiServiceClient.describe(buildAiPayload(record));
            if (description != null) {
                record.setAiDescription(description);
                record.setIsFallback(false);
            } else {
                record.setAiDescription("AI description temporarily unavailable.");
                record.setIsFallback(true);
            }
            repository.save(record);
        } catch (Exception e) {
            log.error("Async AI enrichment failed for record {}: {}", recordId, e.getMessage());
        }
    }

    @Transactional
    public HealthRecord triggerAiRecommend(Long id) {
        HealthRecord record = findById(id);
        try {
            String result = aiServiceClient.recommend(buildAiPayload(record));
            if (result != null) {
                record.setAiRecommendations(result);
                record.setIsFallback(false);
            } else {
                record.setAiRecommendations("[{\"action_type\":\"MEDICAL\",\"description\":\"AI recommendations temporarily unavailable. Please try again.\",\"priority\":\"LOW\"}]");
                record.setIsFallback(true);
            }
        } catch (Exception e) {
            log.error("AI recommend failed for record {}: {}", id, e.getMessage());
            record.setAiRecommendations("[{\"action_type\":\"MEDICAL\",\"description\":\"AI recommendations temporarily unavailable. Please try again.\",\"priority\":\"LOW\"}]");
            record.setIsFallback(true);
        }
        return repository.save(record);
    }

    @Transactional
    public HealthRecord triggerAiReport(Long id) {
        HealthRecord record = findById(id);
        try {
            String result = aiServiceClient.generateReport(buildAiPayload(record));
            if (result != null) {
                record.setAiReport(result);
                record.setIsFallback(false);
            } else {
                record.setAiReport("{\"title\":\"Health Assessment Report\",\"summary\":\"Report generation temporarily unavailable.\",\"overview\":\"Please try again later.\",\"key_findings\":[],\"recommendations\":[],\"risk_level\":\"UNKNOWN\"}");
                record.setIsFallback(true);
            }
        } catch (Exception e) {
            log.error("AI report failed for record {}: {}", id, e.getMessage());
            record.setAiReport("{\"title\":\"Health Assessment Report\",\"summary\":\"Report generation temporarily unavailable.\",\"overview\":\"Please try again later.\",\"key_findings\":[],\"recommendations\":[],\"risk_level\":\"UNKNOWN\"}");
            record.setIsFallback(true);
        }
        return repository.save(record);
    }

    private void updateStatus(HealthRecord r) {
        double score = r.getHealthScore() != null ? r.getHealthScore().doubleValue() : 0;
        r.setStatus(score >= 75 ? "EXCELLENT" : score >= 50 ? "GOOD" : score >= 30 ? "FAIR" : "POOR");
    }

    private BigDecimal calculateScore(HealthRecord r) {
        double score = 100.0;
        if (r.getBmi() != null) {
            double bmi = r.getBmi().doubleValue();
            if (bmi < 18.5 || bmi > 30) score -= 15;
            else if (bmi > 25) score -= 7;
        }
        if (r.getBloodPressureSystolic() != null && r.getBloodPressureSystolic() > 140) score -= 15;
        if (r.getBloodPressureDiastolic() != null && r.getBloodPressureDiastolic() > 90) score -= 10;
        if (r.getCholesterol() != null && r.getCholesterol() > 200) score -= 10;
        if (r.getBloodSugar() != null && r.getBloodSugar().doubleValue() > 100) score -= 10;
        if (r.getExerciseHoursPerWeek() != null && r.getExerciseHoursPerWeek().doubleValue() >= 3) score += 5;
        if (r.getSleepHoursPerDay() != null) {
            double sleep = r.getSleepHoursPerDay().doubleValue();
            if (sleep < 6 || sleep > 9) score -= 8;
        }
        if (Boolean.TRUE.equals(r.getSmoking())) score -= 20;
        if (r.getAlcoholUnitsPerWeek() != null && r.getAlcoholUnitsPerWeek() > 14) score -= 10;
        if (r.getStressLevel() != null && r.getStressLevel() >= 8) score -= 10;
        return BigDecimal.valueOf(Math.max(0, Math.min(100, score)));
    }

    private Map<String, Object> buildAiPayload(HealthRecord r) {
        Map<String, Object> data = new HashMap<>();
        data.put("title",                    r.getTitle());
        data.put("age",                      r.getAge());
        data.put("bmi",                      r.getBmi());
        data.put("blood_pressure_systolic",  r.getBloodPressureSystolic());
        data.put("blood_pressure_diastolic", r.getBloodPressureDiastolic());
        data.put("cholesterol",              r.getCholesterol());
        data.put("blood_sugar",              r.getBloodSugar());
        data.put("exercise_hours_per_week",  r.getExerciseHoursPerWeek());
        data.put("sleep_hours_per_day",      r.getSleepHoursPerDay());
        data.put("smoking",                  r.getSmoking());
        data.put("alcohol_units_per_week",   r.getAlcoholUnitsPerWeek());
        data.put("stress_level",             r.getStressLevel());
        data.put("health_score",             r.getHealthScore());
        return data;
    }
}