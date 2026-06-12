package com.internship.tool.config;

import com.internship.tool.entity.AuditLog;
import com.internship.tool.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class AuditAspect {
    private final AuditLogRepository auditLogRepository;

    @AfterReturning(
        pointcut = "execution(* com.internship.tool.service.HealthRecordService.create(..)) || " +
                   "execution(* com.internship.tool.service.HealthRecordService.update(..)) || " +
                   "execution(* com.internship.tool.service.HealthRecordService.softDelete(..))",
        returning = "result")
    public void logAudit(JoinPoint jp, Object result) {
        try {
            String method = jp.getSignature().getName();
            String action = method.equals("create") ? "CREATE"
                          : method.equals("update") ? "UPDATE" : "DELETE";
            String username = "anonymous";
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null) username = auth.getName();
            Long entityId = null;
            if (result instanceof com.internship.tool.entity.HealthRecord hr) {
                entityId = hr.getId();
            }
            auditLogRepository.save(AuditLog.builder()
                .entityName("HealthRecord").entityId(entityId)
                .action(action).performedBy(username).build());
        } catch (Exception e) {
            log.warn("Audit logging failed: {}", e.getMessage());
        }
    }
}
