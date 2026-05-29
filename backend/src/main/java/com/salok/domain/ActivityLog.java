package com.salok.domain;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "activity_logs")
@Getter
@NoArgsConstructor
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long activityId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDate logDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    @Column(length = 50)
    private String subCategory;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private Map<String, Object> content;

    @Column
    private Integer totalKcal;

    @Column(length = 255)
    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder
    public ActivityLog(User user, LocalDate logDate, Category category,
                       String subCategory, Map<String, Object> content, String imageUrl) {
        this.user = user;
        this.logDate = logDate;
        this.category = category;
        this.subCategory = subCategory;
        this.content = content;
        this.imageUrl = imageUrl;
    }

    public void updateTotalKcal(Integer totalKcal) {
        this.totalKcal = totalKcal;
    }

    public void update(String subCategory, Map<String, Object> content, Integer totalKcal) {
        this.subCategory = subCategory;
        this.content = content;
        this.totalKcal = totalKcal;
    }

    public enum Category { DIET, EXERCISE }
}
