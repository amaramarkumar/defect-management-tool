package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.WorkflowTransition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkflowTransitionRepository extends JpaRepository<WorkflowTransition, Long> {

    List<WorkflowTransition> findByWorkflowId(Long workflowId);

    List<WorkflowTransition> findByFromStatusAndToStatus(String fromStatus, String toStatus);

    Optional<WorkflowTransition> findByIdAndDeletedFalse(Long id);
}