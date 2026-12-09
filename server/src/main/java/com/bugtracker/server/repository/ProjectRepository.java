package com.bugtracker.server.repository;

import com.bugtracker.server.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("select distinct p from Project p join p.memberships m where m.user.id = :userId order by p.id")
    List<Project> findByMember(@Param("userId") Long userId);

    @Override
    @Transactional
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Project p where p = :project")
    void delete(@Param("project") Project project);
}
