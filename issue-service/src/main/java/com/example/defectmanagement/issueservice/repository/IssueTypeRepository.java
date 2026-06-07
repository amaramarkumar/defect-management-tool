package com.example.defectmanagement.issueservice.repository;

import com.example.defectmanagement.issueservice.model.IssueType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface IssueTypeRepository extends JpaRepository<IssueType, Long> {
    Optional<IssueType> findByName(String name);
}