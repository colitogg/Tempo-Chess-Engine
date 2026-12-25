# Tempo vs. Stockfish 19

*December 15–16, 2026* · [Back to Tempo](README.md)

## Summary

Tempo Next won all three completed matches against Stockfish 19 after development. These matches covered 3,110 games. The clearest evidence came from the 2,800-game match. The 100-game one-minute result was close enough that an even matchup remains plausible.

All results are from Tempo's perspective. A win earns one point and a draw earns half a point. The clock lists starting time per side plus the increment earned after each move.

## Completed matches against stockfish 19

| Match | Clock | Games | Wins | Draws | Losses | Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Main match | 2 s + 20 ms | 2800 | 955 | 1273 | 572 | 56.84% |
| Follow-up | 6 s + 60 ms | 210 | 69 | 111 | 30 | 59.29% |
| One minute | 60 s + 0 | 100 | 30 | 48 | 22 | 54.00% |

Each opening was played twice, once with each engine as White. The intervals below use the opening pair as the statistical unit. They are approximate 95% confidence intervals for Tempo's share of the points.

| Match | Pairs won | Tied | Lost | 95% score interval |
| --- | ---: | ---: | ---: | ---: |
| Main match | 564 | 623 | 213 | 55.84% to 57.84% |
| Follow-up | 49 | 43 | 13 | 55.76% to 62.82% |
| One minute | 14 | 29 | 7 | 49.28% to 58.72% |

### Main match

The 1,400 opening pairs and stopping point were chosen in advance. Tempo scored 1,591.5 points to Stockfish's 1,208.5. All decisive games ended in checkmate. The match used fresh openings after development.

### Follow-up

Tempo scored 124.5 points to 85.5 on 105 different opening pairs. The longer clock was chosen during the main match. Neither engine lost on time in this follow-up.

### One minute

Tempo won 54–46 on points. It won 27 games by checkmate and three on time. Stockfish won 21 by checkmate and one on time. A fifth timeout counted as a draw because Stockfish had only a king left when Tempo ran out of time. The other 47 draws comprised 32 repetition or fifty-move claims, 11 insufficient-material draws and four stalemates.

## Interrupted three-minute match

| Match | Clock | Games | Wins | Draws | Losses | Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Partial only | 180 s + 0 | 108 | 34 | 52 | 22 | 55.56% |

The test machine disconnected during a planned 1,000-game run. These 108 games are the last confirmed checkpoint. The full match was never verified. This partial score is excluded from the completed results.

## Development and control tests

| Match | Clock | Games | Wins | Draws | Losses | Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Development 1 | 2 s + 20 ms | 280 | 86 | 137 | 57 | 55.18% |
| Development 2 | 2 s + 20 ms | 280 | 89 | 127 | 64 | 54.46% |
| Early fork | 2 s + 0 | 8 | 0 | 6 | 2 | 37.50% |

Both development candidates faced Stockfish 19 on the same 140 opening pairs. Mode 1 shortened searches on forced moves. Mode 2 also spent extra time on unsettled decisions when ahead on the clock. Mode 1 was selected under the preset rule. The early fork was a separate prototype that skipped search on forced moves. Its eight games were a smoke test.

| Match | Clock | Games | Wins | Draws | Losses | Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Timing check | 2 s + 20 ms | 700 | 191 | 323 | 186 | 50.36% |

The timing check compared Tempo Next mode 1 with mode 0 of the SAME development build. The opponent here was not Stockfish 19. The custom time cap cut average forced-reply time from 15.21 ms to 7.08 ms. The score interval was 48.57% to 52.15%, so the test did not establish that this change alone improved playing strength.

## Test setup and limits

The main, follow-up and one-minute tests used the same Linux x86-64 VNNI512 builds, one engine thread per side, 32 MiB of hash per engine, 10 ms move overhead, no pondering and no endgame tablebases. The runner measured wall time including UCI communication. The tests used the UHO_4060_v4 opening set, shuffled with seed 191215. These openings can favor White, which is why reversing colors matters.

Tempo Next used a newer Stockfish development snapshot and neural network as well as custom timing logic. Results measure that entire combination. They do not establish a universal Elo rating or strength at tournament time controls. The Windows overlay uses three seconds per position. Its fixed search time differs from the game clocks here, and the overlay itself was not the competitor in these matches.

## Records

This report summarizes the saved results and verification output from the original runs. The original scratch records were cleared during workspace maintenance, so no fresh replay was performed for this report.

- `TempoNext-Games.zip` contains the main, follow-up, development and timing
tests (4,270 games including the control).
- `Tempo-1min.zip` contains the one-minute match and its verification files.
- `Tempo-1min.pgn` contains the same 100 games for replay.

The interrupted three-minute run is not included in these archives.
