package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {

    Optional<Issue> findByKeyAndProjectId(String key, Long projectId);

    List<Issue> findByProjectId(Long projectId);

    List<Issue> findByAssigneeId(Long assigneeId);

    List<Issue> findByReporterId(Long reporterId);

    List<Issue> findByIssueTypeId(Long issueTypeId);

    List<Issue> findByPriority(String priority);

    List<Issue> findByStatus(String status);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Issue i SET i.deleted = true WHERE i.id = :id")
    void softDelete(@Param("id") Long id);
}