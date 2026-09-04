package com.competitionhub.resources.repositories;
import com.competitionhub.resources.entities.Venue;import java.util.*;import org.springframework.data.domain.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface VenueRepository extends JpaRepository<Venue,UUID>{Page<Venue> findByOrganizationId(UUID id,Pageable p);Optional<Venue> findByIdAndOrganizationId(UUID id,UUID orgId);}
