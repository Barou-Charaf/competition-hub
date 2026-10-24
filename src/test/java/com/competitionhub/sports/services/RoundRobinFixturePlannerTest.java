package com.competitionhub.sports.services;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class RoundRobinFixturePlannerTest {
    @Test
    void createsRealMatchdaysWithoutRepeatingAnEntrantInARound() {
        var fixtures = RoundRobinFixturePlanner.plan(List.of("A", "B", "C", "D"), false);

        assertThat(fixtures).hasSize(6);
        assertThat(fixtures.stream().map(RoundRobinFixturePlanner.Pairing::roundNumber).distinct())
                .containsExactly(1, 2, 3);
        for (int round = 1; round <= 3; round++) {
            int currentRound = round;
            var entrants = fixtures.stream()
                    .filter(pairing -> pairing.roundNumber() == currentRound)
                    .flatMap(pairing -> java.util.stream.Stream.of(pairing.home(), pairing.away()))
                    .toList();
            assertThat(entrants).doesNotHaveDuplicates().hasSize(4);
        }
    }

    @Test
    void givesOneByePerRoundForAnOddNumberOfEntrants() {
        var fixtures = RoundRobinFixturePlanner.plan(List.of("A", "B", "C", "D", "E"), false);

        assertThat(fixtures).hasSize(10);
        assertThat(fixtures.stream().map(RoundRobinFixturePlanner.Pairing::roundNumber).distinct())
                .containsExactly(1, 2, 3, 4, 5);
        for (int round = 1; round <= 5; round++) {
            int currentRound = round;
            assertThat(fixtures.stream().filter(pairing -> pairing.roundNumber() == currentRound)).hasSize(2);
        }
    }

    @Test
    void reversesHomeAndAwayFixturesInASecondLeg() {
        var fixtures = RoundRobinFixturePlanner.plan(List.of("A", "B", "C", "D"), true);

        assertThat(fixtures).hasSize(12);
        assertThat(fixtures.stream().filter(pairing -> pairing.roundNumber() <= 3)).allSatisfy(firstLeg ->
                assertThat(fixtures).anySatisfy(secondLeg -> {
                    assertThat(secondLeg.roundNumber()).isEqualTo(firstLeg.roundNumber() + 3);
                    assertThat(secondLeg.home()).isEqualTo(firstLeg.away());
                    assertThat(secondLeg.away()).isEqualTo(firstLeg.home());
                }));
    }
}
