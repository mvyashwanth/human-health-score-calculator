package com.internship.tool.service;

import com.internship.tool.entity.HealthRecord;
import com.internship.tool.exception.ResourceNotFoundException;
import com.internship.tool.repository.HealthRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HealthRecordServiceTest {

    @Mock HealthRecordRepository repository;
    @Mock AiServiceClient aiServiceClient;
    @InjectMocks HealthRecordService service;

    private HealthRecord sample;

    @BeforeEach
    void setUp() {
        sample = HealthRecord.builder()
            .id(1L).title("Test Patient").age(35)
            .bmi(BigDecimal.valueOf(24.5))
            .bloodPressureSystolic(120).bloodPressureDiastolic(80)
            .cholesterol(190).bloodSugar(BigDecimal.valueOf(95))
            .exerciseHoursPerWeek(BigDecimal.valueOf(3.5))
            .sleepHoursPerDay(BigDecimal.valueOf(7.5))
            .smoking(false).alcoholUnitsPerWeek(3).stressLevel(4)
            .status("ACTIVE").build();
    }

    @Test void findById_exists_returnsRecord() {
        when(repository.findByIdAndDeletedAtIsNull(1L)).thenReturn(Optional.of(sample));
        assertThat(service.findById(1L).getTitle()).isEqualTo("Test Patient");
    }

    @Test void findById_missing_throwsException() {
        when(repository.findByIdAndDeletedAtIsNull(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.findById(99L)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test void findAll_returnsPaginated() {
        when(repository.findByDeletedAtIsNull(any())).thenReturn(new PageImpl<>(List.of(sample)));
        assertThat(service.findAll(PageRequest.of(0,10)).getContent()).hasSize(1);
    }

    @Test void create_calculatesHealthScore() {
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        HealthRecord r = service.create(sample);
        assertThat(r.getHealthScore()).isNotNull();
        assertThat(r.getHealthScore().doubleValue()).isBetween(0.0, 100.0);
    }

    @Test void create_smoker_hasLowerScore() {
        HealthRecord smoker = HealthRecord.builder().age(35).bmi(BigDecimal.valueOf(24.5))
            .bloodPressureSystolic(120).bloodPressureDiastolic(80).smoking(true).status("ACTIVE").build();
        HealthRecord nonsmoker = HealthRecord.builder().age(35).bmi(BigDecimal.valueOf(24.5))
            .bloodPressureSystolic(120).bloodPressureDiastolic(80).smoking(false).status("ACTIVE").build();
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        double s1 = service.create(smoker).getHealthScore().doubleValue();
        double s2 = service.create(nonsmoker).getHealthScore().doubleValue();
        assertThat(s1).isLessThan(s2);
    }

    @Test void softDelete_setsDeletedAt() {
        when(repository.findByIdAndDeletedAtIsNull(1L)).thenReturn(Optional.of(sample));
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        service.softDelete(1L);
        assertThat(sample.getDeletedAt()).isNotNull();
        assertThat(sample.getStatus()).isEqualTo("DELETED");
    }

    @Test void getStats_returnsCorrectKeys() {
        when(repository.countByDeletedAtIsNull()).thenReturn(30L);
        when(repository.countByStatusAndDeletedAtIsNull(anyString())).thenReturn(5L);
        when(repository.findAverageHealthScore()).thenReturn(65.5);
        var stats = service.getStats();
        assertThat(stats).containsKeys("total", "active", "avgScore");
        assertThat(stats.get("total")).isEqualTo(30L);
    }

    @Test void update_changesTitle() {
        HealthRecord updated = HealthRecord.builder().title("Updated").age(36)
            .bmi(BigDecimal.valueOf(23.0)).smoking(false).status("GOOD").build();
        when(repository.findByIdAndDeletedAtIsNull(1L)).thenReturn(Optional.of(sample));
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        assertThat(service.update(1L, updated).getTitle()).isEqualTo("Updated");
    }

    @Test void score_highBP_reducesScore() {
        sample.setBloodPressureSystolic(150); sample.setBloodPressureDiastolic(95);
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        assertThat(service.create(sample).getHealthScore().doubleValue()).isLessThan(85.0);
    }

    @Test void score_neverOutOfRange() {
        sample.setSmoking(true); sample.setBloodPressureSystolic(160);
        sample.setCholesterol(260); sample.setStressLevel(10); sample.setAlcoholUnitsPerWeek(20);
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        double score = service.create(sample).getHealthScore().doubleValue();
        assertThat(score).isBetween(0.0, 100.0);
    }

    @Test void score_goodLifestyle_highScore() {
        sample.setExerciseHoursPerWeek(BigDecimal.valueOf(5.0));
        sample.setSleepHoursPerDay(BigDecimal.valueOf(8.0));
        sample.setStressLevel(2); sample.setAlcoholUnitsPerWeek(2);
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
        assertThat(service.create(sample).getHealthScore().doubleValue()).isGreaterThan(70.0);
    }
}
