package com.mango.core.user.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(
        name = "social_users",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_social_user_provider_id",
                        columnNames = {"provider", "provider_id"}
                )
        }
)
public class SocialUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private SocialProvider provider;

    @NotNull
    @Column(name = "provider_id")
    private String providerId;
}
