package com.competitionhub.sports.services;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

final class RoundRobinFixturePlanner {
    private RoundRobinFixturePlanner() {}

    record Pairing<T>(T home, T away, int roundNumber) {}

    static <T> List<Pairing<T>> plan(List<T> entrants, boolean doubleRoundRobin) {
        if (entrants.size() < 2) return List.of();

        List<T> rotation = new ArrayList<>(entrants);
        if (rotation.size() % 2 != 0) rotation.add(null);
        int roundsPerLeg = rotation.size() - 1;
        int matchesPerRound = rotation.size() / 2;
        List<Pairing<T>> pairings = new ArrayList<>();

        for (int round = 0; round < roundsPerLeg; round++) {
            for (int pairing = 0; pairing < matchesPerRound; pairing++) {
                T first = rotation.get(pairing);
                T second = rotation.get(rotation.size() - 1 - pairing);
                if (first == null || second == null) continue;

                boolean reverse = (round + pairing) % 2 != 0;
                T home = reverse ? second : first;
                T away = reverse ? first : second;
                pairings.add(new Pairing<>(home, away, round + 1));
                if (doubleRoundRobin) {
                    pairings.add(new Pairing<>(away, home, round + 1 + roundsPerLeg));
                }
            }
            T last = rotation.remove(rotation.size() - 1);
            rotation.add(1, last);
        }

        pairings.sort((left, right) -> Integer.compare(left.roundNumber(), right.roundNumber()));
        return Collections.unmodifiableList(pairings);
    }
}
