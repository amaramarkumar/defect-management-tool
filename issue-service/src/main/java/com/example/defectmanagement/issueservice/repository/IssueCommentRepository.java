package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.IssueComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueCommentRepository extends JpaRepository<IssueComment, Long> {

    List<IssueComment> findByIssueId(Long issueId);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE IssueComment ic SET ic.deleted = true WHERE ic.id = :id")
    void softDelete(@Param("id") Long id);
}