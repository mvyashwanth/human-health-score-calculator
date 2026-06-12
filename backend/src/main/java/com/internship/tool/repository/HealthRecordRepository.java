package com.internship.tool.repository;

import com.internship.tool.entity.HealthRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    Page<HealthRecord> findByDeletedAtIsNull(Pageable pageable);
    Optional<HealthRecord> findByIdAndDeletedAtIsNull(Long id);
    Page<HealthRecord> findByTitleContainingIgnoreCaseAndDeletedAtIsNull(String title, Pageable pageable);
    Page<HealthRecord> findByStatusAndDeletedAtIsNull(String status, Pageable pageable);
    long countByDeletedAtIsNull();
    long countByStatusAndDeletedAtIsNull(String status);
    @Query("SELECT AVG(h.healthScore) FROM HealthRecord h WHERE h.deletedAt IS NULL")
    Double findAverageHealthScore();
    List<HealthRecord> findByDeletedAtIsNull();
}
