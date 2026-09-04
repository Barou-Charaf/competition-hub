package com.competitionhub.resources.repositories;
import com.competitionhub.resources.entities.Resource;import java.util.*;import org.springframework.data.domain.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface ResourceRepository extends JpaRepository<Resource,UUID>{Page<Resource> findByOrganizationId(UUID id,Pageable p);List<Resource> findByOrganizationIdAndStatus(UUID id,com.competitionhub.resources.entities.ResourceStatus status);Optional<Resource> findByIdAndOrganizationId(UUID id,UUID orgId);Optional<Resource> findByIdAndVenueId(UUID id,UUID venueId);}
