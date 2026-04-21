package com.skillswap.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @Email @NotBlank
    @Column(unique = true)
    private String email;

    @NotBlank
    private String password;

    private String bio;
    private String location;

    @Enumerated(EnumType.STRING)
    private UserRole role = UserRole.USER;

    @ManyToMany
    @JoinTable(name = "user_offers",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> offeredSkills = new HashSet<>();

    @ManyToMany
    @JoinTable(name = "user_wants",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> wantedSkills = new HashSet<>();

    private LocalDateTime createdAt = LocalDateTime.now();
}
