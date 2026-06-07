package com.example.defectmanagement.projectservice.repository;

import com.example.defectmanagement.projectservice.model.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {

    List<ProjectMember> findByProjectId(Long projectId);

    List<ProjectMember> findByUserId(Long userId);

    Optional<ProjectMember> findByProjectIdAndUserId(Long projectId, Long userId);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE ProjectMember pm SET pm.deleted = true WHERE pm.id = :id")
    void softDelete(@Param("id") Long id);
}