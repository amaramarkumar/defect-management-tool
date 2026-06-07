package com.example.defectmanagement.projectservice.repository;

import com.example.defectmanagement.projectservice.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    Optional<Project> findByKey(String key);

    List<Project> findByLeadId(Long leadId);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Project p SET p.deleted = true WHERE p.id = :id")
    void softDelete(@Param("id") Long id);
}