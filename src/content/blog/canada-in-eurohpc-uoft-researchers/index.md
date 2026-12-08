---
title: "Canada in EuroHPC: a guide for U of T researchers"
description: "How U of T researchers can apply for free time on JUPITER and Europe's other supercomputers, and what to check before applying."
date: 2026-10-31
authors:
  - Alex Olson
tags:
  - EuroHPC
  - Computing
draft: true
---

On October 30, 2026, Canada joined the [EuroHPC Joint Undertaking](https://www.eurohpc-ju.europa.eu/canada-becomes-39th-participating-state-eurohpc-joint-undertaking-2026-10-30_en), the EU body that procures and operates Europe's flagship supercomputers ([Government of Canada news release](https://www.pm.gc.ca/en/news/news-releases/2026/10/30/canada-and-european-union-announce-new-alliance-future-create-greater)). U of T researchers can now compete for free compute time across its systems—including [JUPITER](https://www.fz-juelich.de/en/jsc/jupiter), Europe's first exascale supercomputer—through peer-reviewed calls similar to the Digital Research Alliance of Canada's Resource Allocation Competition (RAC).

## Available systems and access calls

EuroHPC co-funds supercomputers with its Participating States, and a national centre hosts and operates each machine—much as SciNet runs Trillium. EuroHPC allocates 35% to 50% of each system through peer-reviewed calls, while the host country distributes the remainder domestically ([access policy and FAQ](https://www.eurohpc-ju.europa.eu/supercomputers/supercomputers-access-policy-and-faq_en)). As a Participating State, Canada has access to EuroHPC's share on every machine ([About EuroHPC](https://www.eurohpc-ju.europa.eu/about/discover-eurohpc-ju_en)).

JUPITER, hosted at the Jülich Supercomputing Centre in Germany, is the largest system. Its GPU partition (the Booster) has four NVIDIA GH200 superchips per node, each pairing a 72-core Arm CPU with a 96 GB H100 GPU ([technical guidelines](https://www.eurohpc-ju.europa.eu/document/download/7ac29264-106d-497c-9683-42aec21bf10f_en?filename=Technical_Guidelines%202026_10_12.pdf)). The table below lists the systems open in late 2026; check [EuroHPC's supercomputers page](https://www.eurohpc-ju.europa.eu/supercomputers/our-supercomputers_en) for the current roster.

| System | Host | GPUs | Host CPUs |
| --- | --- | --- | --- |
| JUPITER | Jülich, Germany | NVIDIA H100 (in GH200 superchips) | Arm (NVIDIA Grace; SiPearl Rhea1 in the Cluster module) |
| LUMI | CSC, Finland | AMD Instinct | x86 (AMD EPYC) |
| Leonardo | CINECA, Italy | NVIDIA Ampere | x86 (Intel) |
| MareNostrum 5 | Barcelona Supercomputing Center, Spain | NVIDIA Hopper and GB200 | x86 (Intel Sapphire Rapids); Arm (Grace) on GB200 and Grace nodes |
| Arrhenius | NAISS, Sweden | NVIDIA Grace Hopper | Arm (Grace) on GPU nodes; x86 (AMD Turin) |
| MeluXina | LuxProvide, Luxembourg | NVIDIA A100 | x86 (AMD EPYC) |
| Karolina | IT4Innovations, Czechia | NVIDIA A100 | x86 (AMD EPYC) |
| Deucalion | FCT, Portugal | NVIDIA A100 | Arm (Fujitsu A64FX) and x86 (AMD EPYC) partitions |
| Vega | IZUM, Slovenia | NVIDIA A100 | x86 (AMD EPYC) |
| Discoverer | Sofia Tech Park, Bulgaria | NVIDIA H200 | x86 (AMD EPYC) |

Allocations are awarded across five main access modes:

| Call | Purpose | Length | Cut-offs | Average award per project, node hours (all machines, 2021–2026) |
| --- | --- | --- | --- | --- |
| [Benchmark Access](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-benchmark-access_en) | Porting and scaling tests ahead of a larger proposal | Up to 3 months | 1st of every month | ~5,000 |
| [Development Access](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-development-access_en) | Code development and optimization | Up to 1 year | 1st of every month | ~7,000 |
| [AI for Science and Collaborative EU Projects](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-ai-science-and-collaborative-eu-projects_en) | AI model training for research | 6 months | Roughly every 2 months | ~61,000 |
| [Regular Access](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-regular-access-mode_en) | Standard research projects | 1 year | Twice a year | ~125,000 |
| [Extreme Scale Access](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-extreme-scale-access-mode_en) | Flagship-scale projects | 1 year | Twice a year | ~620,000 |

For AI training, the AI for Science and Collaborative EU Projects call provides six-month allocations on EuroHPC's [AI Factory](https://www.eurohpc-ju.europa.eu/ai-factories_en) capacity across LUMI, Leonardo, MareNostrum 5, and MeluXina. JUPITER is not part of that call, so AI training on JUPITER goes through Regular or Extreme Scale Access. Despite its title, the AI for Science call is open regardless of whether a project has national or European funding and requires no European partner ([access policy](https://www.eurohpc-ju.europa.eu/document/download/30614065-6dd6-4206-8065-fc97948e5e2c_en?filename=EuroHPC%20JU%20Access%20Policy%20-%20Version%202025.12.pdf), §3.2).

Canada's membership also covers EuroHPC's quantum systems. The [Quantum Access Pilot](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-quantum-access-pilot-mode_en) awards three- or six-month allocations for testing methods and gathering performance data, with access granted within two weeks of a cut-off.

## Fit and eligibility conditions

EuroHPC makes the most sense when your workload needs more compute—especially GPU capacity—than Canadian allocations can provide. In its 2025 round, the Alliance was able to award only 31% of requested GPU time through the RAC ([RAC 2025 results](https://alliancecan.ca/sites/default/files/2025-06/Report%20of%20RAC%202025%20results%20%28EN%29.pdf)). Strong candidates include codes that already scale across multiple GPU nodes and AI training runs that outstrip an Alliance allocation.

These systems are built for large, multi-node jobs. On JUPITER, the minimum job size is one full node (four GPUs), and small jobs are expected to represent only a minor share of requested time ([technical guidelines](https://www.eurohpc-ju.europa.eu/document/download/7ac29264-106d-497c-9683-42aec21bf10f_en?filename=Technical_Guidelines%202026_10_12.pdf)). Workloads dominated by independent single-GPU runs are a poor fit.

Before applying, check four key requirements:

- **Open, civilian research:** Projects must be open and civilian. You commit to publishing results, acknowledging EuroHPC in every publication and dataset, and submitting a final report ([Regular Access terms of reference](https://www.eurohpc-ju.europa.eu/document/download/58936742-23a9-49b2-ad40-39de8356705f_en?filename=Regular%20Access%20-%20Terms%20of%20Reference.pdf)). Under AI for Science awards, generated data and trained models stay with you ([access policy](https://www.eurohpc-ju.europa.eu/document/download/30614065-6dd6-4206-8065-fc97948e5e2c_en?filename=EuroHPC%20JU%20Access%20Policy%20-%20Version%202025.12.pdf), §3.2.2), subject to U of T policy and any sponsor or partner agreements, while EuroHPC's open-science principle still expects you to share findings (§1.3).
- **Collaborator eligibility:** Every user on the allocation, including external collaborators, must be affiliated with an organization in an EU member state or another Participating State such as Canada. Systems procured since 2020 (including JUPITER) also allow users from countries associated with Horizon Europe or Digital Europe (access policy, §1.3). A collaborator in Germany can use the allocation, whereas one in the United States cannot; accounts are issued only to individuals named in the proposal ([how to apply](https://www.eurohpc-ju.europa.eu/document/download/8613fe77-6d72-43c6-91f1-8f10c5f539a7_en?filename=EuroHPC%20JU%20calls%20for%20proposals%20-%20How%20to%20access_0.pdf)).
- **PI contract duration:** The principal investigator must hold an employment contract with the applying institution (U of T or an affiliated hospital research institute) extending at least three months past the end of the allocation (Regular Access terms of reference). Because a one-year Regular allocation starts four to five months after the cut-off, the PI's contract needs to run roughly 20 months past the cut-off. Postdocs whose contracts meet that threshold can serve as PI; graduate students and shorter-term postdocs can join as team members.
- **Data residency and retention:** Project data sits at a European hosting centre and must be removed from JUPITER within three months of the project ending (technical guidelines). Moving personal, health, licensed, or partner-confidential data outside Canada requires checking with your research ethics board, the data custodian named in any data-sharing agreement, the U of T office overseeing relevant partner agreements, and applicable dataset licences.

## Preparing a proposal

### Review funded projects

Start by browsing EuroHPC's [awarded projects catalogue](https://www.eurohpc-ju.europa.eu/supercomputers/awarded-projects_en), which lists hundreds of funded projects along with summaries, awarded hours, and participating institutions. You can filter by research domain, access mode, and system (including JUPITER's Booster). Full proposals are not published, but the summaries give a clear sense of scope and scale.

### Audit hardware and software compatibility

Match your stack to the target machine. LUMI runs AMD GPUs, while the other systems use NVIDIA GPUs. JUPITER, Arrhenius's Grace Hopper nodes, and MareNostrum 5's GB200 nodes use Arm CPUs, so check for x86-specific dependencies: x86-only containers or binaries, Intel MKL and compilers, AVX intrinsics, and Python packages without `aarch64` wheels.

### Test locally before applying

You can retire much of the porting risk on Canadian systems:

- **CUDA and multi-GPU scaling:** [Trillium](https://scinethpc.ca/trillium/) has 63 GPU nodes, each with four 80 GB NVIDIA H100s on x86 AMD CPUs, making it well suited for testing CUDA builds and multi-GPU communication.
- **Arm builds:** None of the Alliance's national clusters uses Arm CPUs, but any Arm environment can surface CPU-side build issues early. On an Apple-silicon Mac, pass `--platform linux/arm64` when running Linux containers so Docker does not silently fall back to x86 emulation.
- **AMD GPUs (LUMI):** [Nibi](https://docs.alliancecan.ca/wiki/Nibi) at Waterloo has six AMD MI300A nodes for testing ROCm builds. Because the MI300A shares unified memory between CPU and GPU—unlike LUMI's MI250X GPUs—code that relies on shared memory can pass on Nibi and fail on LUMI. Compile for both `gfx90a` and `gfx942` and verify on LUMI.

Final testing requires a Benchmark or Development allocation on the target system itself.

### Plan for job limits and scaling data

JUPITER enforces a 24-hour wall-time limit, so longer runs must support checkpoint and restart (technical guidelines).

Regular and Extreme Scale proposals—though not AI for Science—must include your own scaling data collected directly on the target machine for a representative problem up to the node counts you plan to request. Vendor plots, published benchmarks, and Trillium runs are not accepted. EuroHPC recommends applying for a Benchmark allocation at least one month before your target cut-off ([evaluation slides](https://www.eurohpc-ju.europa.eu/document/download/0e45495b-77a9-4ba4-b43b-60bd5e5b0dff_en?filename=Evaluations%20of%20Access%20calls.pdf)), but two to three months gives more realistic time to run the tests. Teams new to multi-node scaling can also look at SciNet's HPC205 course ([SciNet education](https://education.scinet.utoronto.ca/)).

### Watch cut-offs and keep applying to the RAC

Benchmark and Development cut-offs fall on the 1st of every month, with awards typically granted within two to three weeks. Regular Access runs twice a year—in late March and early September in 2026—with allocations beginning four to five months later. Upcoming dates are posted on each call's page in the table above. Cut-offs close at 10:00 a.m. CET (4:00 a.m. in Toronto for most of the year), so submit the day before via the [EuroHPC access portal](https://access.eurohpc-ju.europa.eu/).

Continue applying to the RAC as usual; EuroHPC is completely separate from the [Alliance](https://alliancecan.ca/en/our-services/advanced-research-computing/accessing-advanced-research-computing-resources).

## Support and contacts

- **SciNet:** Email support@scinet.utoronto.ca for help building, profiling, and scaling code on Trillium. Include your code, target EuroHPC machine, and the largest job size you need to demonstrate.
- **EuroHPC and hosting centres:** Direct eligibility questions to access@eurohpc-ju.europa.eu. Once awarded, the hosting centre handles accounts and first-line support, and EuroHPC's EPICURE project assists with porting, scaling, and optimization ([FAQ](https://www.eurohpc-ju.europa.eu/supercomputers/supercomputers-access-policy-and-faq_en)).
- **U of T Research Services Office:** If a European group invites you into a consortium applying for EuroHPC research funding, contact the RSO international team before committing—Canadian eligibility for research funding is determined call by call ([VPRI contacts](https://research.utoronto.ca/contact-us)).
- **Carte:** For questions about this guide, contact carte@utoronto.ca.

## Further reading

- [Awarded projects catalogue](https://www.eurohpc-ju.europa.eu/supercomputers/awarded-projects_en) (searchable by domain and system)
- [EuroHPC access calls webinar (May 13, 2026)](https://www.eurohpc-ju.europa.eu/media-events/events/eurohpc-access-calls-webinar-evaluation-process-technical-assessment-and-best-practices-2026-05-13_en): recording and slides on evaluation criteria and common failure modes
- [EuroHPC access policy and FAQ](https://www.eurohpc-ju.europa.eu/supercomputers/supercomputers-access-policy-and-faq_en)
- [Calls for proposals: how to apply](https://www.eurohpc-ju.europa.eu/document/download/8613fe77-6d72-43c6-91f1-8f10c5f539a7_en?filename=EuroHPC%20JU%20calls%20for%20proposals%20-%20How%20to%20access_0.pdf) (PDF)
- [Technical guidelines for access calls](https://www.eurohpc-ju.europa.eu/document/download/7ac29264-106d-497c-9683-42aec21bf10f_en?filename=Technical_Guidelines%202026_10_12.pdf) (PDF; check individual call pages for the latest version)
- [EuroHPC access portal](https://access.eurohpc-ju.europa.eu/)
