package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.Workflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkflowRepository extends JpaRepository<Workflow, Long> {

    List<Workflow> findByIssueTypeId(Long issueTypeId);

    List<Workflow> findByProjectId(Long projectId);

    List<Workflow> findByIsDefault(boolean isDefault);

    Optional<Workflow> findByIdAndDeletedFalse(Long id);
}