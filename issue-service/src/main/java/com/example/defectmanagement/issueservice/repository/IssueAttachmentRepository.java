package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.IssueAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueAttachmentRepository extends JpaRepository<IssueAttachment, Long> {

    List<IssueAttachment> findByIssueId(Long issueId);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE IssueAttachment ia SET ia.deleted = true WHERE ia.id = :id")
    void softDelete(@Param("id") Long id);
}