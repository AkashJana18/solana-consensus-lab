# Grant proposal: Solana Consensus Lab

**Request:** $10,000

## Summary

Solana Consensus Lab is an Apache-2.0, browser-only teaching tool for Solana
consensus. It runs the same scenario under TowerBFT and Alpenglow, side by
side, and every frame comes from a deterministic Rust trace. The same
repository contains the SVM Lab, a work-in-progress surface for the runtime
layer below consensus.

The project is an official community partner of the dev3pack Global Hackathon,
and SolRef.fun's consensus module is embedding SCL through iframes. This
proposal funds four workstreams: core development, educational content,
ecosystem adoption, and research tooling. The goal is a sustainable public good
for Solana developers and researchers.

## Why now

Alpenglow (SIMD-0326) activated on Solana mainnet on 21 October 2026, at epoch
1064. It is the biggest change to Solana's consensus layer since TowerBFT, and
many courses still teach the pre-Alpenglow model.

There is no interactive, side-by-side, protocol-faithful explanation of the
change that a student can run in a browser. Anza's reference repository ships a
headless latency and bandwidth simulation with no UI and no TowerBFT
comparison.

The layer below consensus has the same problem. SVM material is often static
diagrams or full source code, with little in between that a student can step
through, inspect, and break.

## What ships today

- **Consensus simulator.** Live at
  [solanaconsensuslab.com](https://www.solanaconsensuslab.com). TowerBFT and
  Alpenglow, side-by-side compare, guided lessons with frame-exact breakpoints,
  shareable moments, and CLI sweeps. Unit, property-based, and end-to-end tests
  run in CI on every push.
- **SVM Lab (WIP).** Live at
  [`/svm/`](https://www.solanaconsensuslab.com/svm/) with three chapters:
  validator memory and the five sBPF regions, the Rust to sBPF toolchain and
  deploy console, and a step debugger over registers, memory, syscalls, and
  compute units. The trace comes from `svm-core`, an sBPF-shaped interpreter,
  not the Agave VM. CPI, full syscall coverage, and a real JIT comparison are
  future work and are labelled as models.

## The plan

Four workstreams, $10,000 over six months. Payments are milestone-based: each
line is released when its deliverables are public and verifiable.

| Workstream | Amount | What it funds |
| --- | --- | --- |
| Core development | $5,000 | Visualizer, protocol accuracy, 3-4 new interactive simulations |
| Educational content | $1,000 | 5-6 short YouTube videos on consensus and SCL |
| Ecosystem adoption | $1,000 | Instructor pack, embeddable widget, 2+ integrations |
| Research tooling | $3,000 | Reproducible consensus experiments and a research stipend |
| **Total** | **$10,000** | |

### 1. Core development

Three or four new simulations, chosen for teaching value: Byzantine behaviour
and the 20% double-sign wall;
Alpenglow's adversarial paths. Optional SVM work, only if the consensus scope
is complete. Each simulation ships with a lesson, tests, a protocol note, and a
compatibility note against Agave and SIMD-0326. Blueshift is a potential
curriculum and review partner. Much more visual from Blueshifts curriculum for complex topics.
Already got few likes from Prof Roger Wattenhofer on [𝕏](https://x.com/TheWattenhofer/status/2112604390129582370).

**Verify:** `cargo test --workspace`, `bun run e2e`

### 2. Educational content

Five or six short explainers, under five minutes each: TowerBFT vs Alpenglow,
why votes cost block space, Skip certificates, lockouts and partitions,
Byzantine behaviour, and the SVM Lab. A few creators have expressed interest,
and the first video is being recorded. Each video ships with a script and
captions and is linked from the matching lesson.

**Verify:** a public playlist with the videos, and links from the site.

### 3. Ecosystem adoption

Complete the SolRef.fun integration, ship an instructor pack, and add two or
more integrations with bootcamps, hackathons, or developer tools. The
instructor pack includes a lesson plan, a scenario list, and a short grading
rubric. The embeddable widget is the same iframe path that integration uses.
Solana School & Dev3pack will be using it in their next cohorts.

**Verify:** live embeds, partner confirmations, and a short adoption report
with baseline and endline usage numbers.

### 4. Research tooling

Trace bundles, a scenario and parameter export format, sweep charts in the UI,
and a reproducibility guide. One experiment, for example the timeout/skip
boundary, with a seed, a command, and a published figure. Part of this line is
a small stipend for a consensus researcher to co-design and review the
experiment.

**Verify:** the researcher reproduces the figure from the repository on a clean
machine.

### Timeline

| Months | Core | Content | Adoption | Research |
| --- | --- | --- | --- | --- |
| 1-2 | Simulation 1 | Videos 1-2 | Instructor pack | Experiment design |
| 3-4 | Simulation 2 | Videos 3-4 | Embeddable widget | Experiment run |
| 5-6 | Simulations 3-4 | Videos 5-6 | 2+ integrations | Report and guide |

## Who it reaches

Partner means a confirmed relationship. Target means the lab is designed for
that audience but has not been adopted there yet.

| Audience | Status | Use case |
| --- | --- | --- |
| dev3pack solana curriculum & Global Hackathon (27-29 Nov 2026, 50+ university hubs) | Official community partner | Hackathon community partner; the lab is a consensus reference for participants, and the SVM Lab covers the runtime layer. |
| SolRef.fun | Integration in progress | A consensus module embedding SCL through iframes; a public landing page is planned. |
| School of Solana (Ackee) | Target | Replace static PoH and TowerBFT slides; homework on the Δtimeout boundary. |
| Turbin3 | Target | Pre-work on commitment levels and why finality moves from ~12.8 s to ~150 ms. |
| Rektoff | Target | Attack-lab scenarios: equivocation, double votes, lockout violations, and switching proofs. |
| Validators, Anza, researchers | Target | CLI sweeps (timeout, offline stake, relay count) exported to CSV; traces for bug reports. |

## Why it is credible

Everything animated in the UI comes from a trace emitted by the Rust core. The
same seed produces a byte-identical trace in the CLI and the browser, so any
screenshot can be reproduced from a command. Property tests check safety (no
conflicting finalization) and liveness (20% or less offline) over random seeds.
CI runs unit, property, and end-to-end tests on every push.

The repository has no backend, wallet, or hosting cost. A grant buys protocol
coverage and teaching material, not infrastructure.

Maintained by Akash Jana (@AkashJana18).
Source: [github.com/AkashJana18/solana-consensus-lab](https://github.com/AkashJana18/solana-consensus-lab).
Updates: [@SolConsensusLab](https://x.com/SolConsensusLab).

### The ask

The scope fits a Superteam microgrant or a Solana Foundation education or public-goods grant.
Happy to adapt the scope to the programme's requirements.
