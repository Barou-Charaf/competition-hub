package com.competitionhub.resources.repositories;
import com.competitionhub.resources.entities.ResourceAvailability;import java.util.*;import org.springframework.data.jpa.repository.JpaRepository;
public interface ResourceAvailabilityRepository extends JpaRepository<ResourceAvailability,UUID>{List<ResourceAvailability> findByResourceIdOrderByStartAt(UUID id);List<ResourceAvailability> findByResourceIdIn(Collection<UUID> ids);Optional<ResourceAvailability> findByIdAndResourceId(UUID id,UUID resourceId);}
