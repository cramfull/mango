package com.mango.media.media.entity;

import com.mango.media.common.entity.BaseTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Getter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@EntityListeners(AuditingEntityListener.class)
@Table(name = "media")
@Inheritance(strategy = InheritanceType.JOINED)
public class Media extends BaseTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String originalFileName;

    // S3 URL (변환 완료 시 업데이트)
    private String path;
    
    // Thumbnail URL (Video인 경우)
    private String thumbnailPath;

    @Column(nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MediaType type; // IMAGE, VIDEO

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MediaStatus status; // PENDING, COMPLETED, FAILED

    public void complete(String path, String thumbnailPath) {
        this.path = path;
        this.thumbnailPath = thumbnailPath;
        this.status = MediaStatus.COMPLETED;
    }

    public void fail() {
        this.status = MediaStatus.FAILED;
    }
}

