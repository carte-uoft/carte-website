---
title: "Canada in EuroHPC: a guide for industry partners"
description: "How companies in Canada can get time on Europe's public supercomputers: access routes, eligibility, IP terms and first steps."
date: 2026-10-31
authors:
  - Alex Olson
tags:
  - EuroHPC
  - Computing
draft: true
---

On October 30, 2026, Canada joined the [EuroHPC Joint Undertaking](https://www.eurohpc-ju.europa.eu/canada-becomes-39th-participating-state-eurohpc-joint-undertaking-2026-10-30_en), the EU body operating Europe's largest public supercomputers ([Government of Canada news release](https://www.pm.gc.ca/en/news/news-releases/2026/10/30/canada-and-european-union-announce-new-alliance-future-create-greater)). Companies established in Canada—including Canadian subsidiaries of US or Japanese firms, as well as EU subsidiaries—can now apply for compute time on these systems. Access is free for open R&D and for eligible AI SMEs (including start-ups), while other organizations can purchase commercial access ([access policy](https://www.eurohpc-ju.europa.eu/document/download/30614065-6dd6-4206-8065-fc97948e5e2c_en?filename=EuroHPC%20JU%20Access%20Policy%20-%20Version%202025.12.pdf)).

## Access routes

Each linked call page lists upcoming cut-offs and participating systems.

| Route | Intended for | Cost | Allocation size and duration | Time to access |
| --- | --- | --- | --- | --- |
| Industry track of [Regular](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-regular-access-mode_en) and [Extreme Scale](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-extreme-scale-access-mode_en) Access | Open R&D led by a company, independently or with academic partners | Free | 1 year | 4–5 months after cut-off (Regular), up to 6 months (Extreme Scale); two cut-offs per year |
| [Playground](https://eurohpc-ju.europa.eu/ai-factories/ai-factories-access-modes_en) (AI Factories) | AI SMEs (including start-ups) new to supercomputing | Free | Limited resources, 3 months | 2 working days |
| [Fast Lane](https://eurohpc-ju.europa.eu/ai-factories/ai-factories-access-modes_en) (AI Factories) | AI SMEs with existing HPC experience | Free | Up to 50,000 GPU hours, 3 months | 4 working days |
| [Large Scale](https://www.eurohpc-ju.europa.eu/large-scale-access-ai-factories_en) (AI Factories) | AI SMEs training large models | Free | Over 50,000 GPU hours, 3–12 months | 10 working days after cut-off; two cut-offs per month |
| [AI for Science and Collaborative EU Projects](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-ai-science-and-collaborative-eu-projects_en) | Companies participating in a Horizon Europe or Digital Europe project | Free | 6 months | Within 1 month of cut-off |
| Commercial access | Any other company or workload, including confidential work | Paid (quoted per request) | As needed | Agreed with EuroHPC; no peer review |

Regular and Extreme Scale Access prioritize 20% of their capacity for industry-led proposals, which are evaluated more heavily on innovation and impact than on scientific excellence ([access policy](https://www.eurohpc-ju.europa.eu/document/download/30614065-6dd6-4206-8065-fc97948e5e2c_en?filename=EuroHPC%20JU%20Access%20Policy%20-%20Version%202025.12.pdf), §2 and §3.3). AI Factory modes cover AI workloads only; simulation and other non-AI workloads go through the industry track or commercial access, where LUMI-C, Leonardo DCGP, and MareNostrum 5 GPP provide large CPU partitions.

Commercial access may account for up to 20% of EuroHPC's computing time on each machine ([Council Regulation (EU) 2021/1173](https://eur-lex.europa.eu/eli/reg/2021/1173/oj), Article 18). There is no application form, peer review, or published price list: email access@eurohpc-ju.europa.eu to agree on systems, resources, duration, and support, and to receive a quote (access policy, §5.4). You then sign an acceptable use agreement confirming that the work is civilian and that your company is established in an eligible country.

## Eligibility

- **Jurisdiction and corporate structure:** The applying entity must be established in an EU member state or another Participating State such as Canada (access policy, §1.3). A company headquartered in the United States or Japan cannot apply directly, but its Canadian or EU subsidiary can, provided the subsidiary's own staff carry out the work. Proposals may also include staff from group companies in other eligible countries, though not from the US or Japanese parent.
- **SME status (free AI Factory modes):** Free AI Factory access is restricted to AI SMEs, including start-ups. Under the [EU SME definition](https://single-market-economy.ec.europa.eu/smes/sme-fundamentals/sme-definition_en), an SME has fewer than 250 staff and either annual turnover up to €50 million or a balance sheet total up to €43 million. If another company holds 25% or more ownership or exercises control, some or all of its figures may be aggregated—meaning subsidiaries of large corporations generally need the industry track or commercial access. Venture capital firms and business angels may each hold up to 50% without triggering aggregation, provided they do not control the company and total angel investment stays under €1.25 million ([SME user guide](https://ec.europa.eu/docsroom/documents/42903/attachments/1/translations/en/renditions/pdf), p. 17).
- **PI and team requirements (industry track):** The principal investigator must be employed by the applying company on a contract extending at least three months past the end of the allocation ([Regular Access terms of reference](https://www.eurohpc-ju.europa.eu/document/download/58936742-23a9-49b2-ad40-39de8356705f_en?filename=Regular%20Access%20-%20Terms%20of%20Reference.pdf)). Everyone on the allocation must be affiliated with an organization in an eligible country, and accounts are granted only to people named in the proposal.
- **Civilian use:** All routes are restricted to civilian work (access policy, §1.3). Suppliers with defence customers remain eligible as long as the project itself is civilian; Regular Access additionally requires committing not to use the results for military purposes ([Regular Access full call details](https://www.eurohpc-ju.europa.eu/document/download/004ebf96-38c2-41a9-ac59-0c252a0267da_en?filename=Regular%20Access%20-%20Full%20Call%20Details.pdf), §3).

## Publication, IP, and confidentiality

Publication and ownership terms vary by route, and joint university projects are additionally governed by your research agreement:

- **Industry track:** Free access requires publishing results and acknowledging EuroHPC (Regular Access terms of reference), with an exception where intellectual property limits disclosure (access policy).
- **AI Factory modes:** SMEs conducting private innovation are exempt from the open-science obligation (access policy, §1.3). Under Large Scale access, generated data and models remain with the company and may be used commercially; SMEs can keep results such as trained models unpublished by submitting a report (§3.3.2.2). Playground and Fast Lane users submit a brief outcome report (§3.3).
- **Commercial access and ownership:** The access policy sets no publication requirement for commercial access (§5.4) and explicitly addresses result ownership only for Large Scale and AI for Science. Confirm ownership terms directly with EuroHPC's access team before proceeding on the industry track or commercial access.
- **Proposal vs. runtime confidentiality:** EuroHPC keeps proposals and reviews confidential (access policy, §2.2.4), but that confidentiality does not extend to data processed on the machines.

## Getting started

### Choose the applying entity and route

Decide whether to apply through a Canadian company or subsidiary, or through an EU subsidiary. If you are targeting free AI Factory modes, confirm your SME status first—accounting for any group companies or investors that count toward the thresholds. Match the route to your project: the industry track for publishable R&D, AI Factory modes for eligible AI SMEs, commercial access for confidential work at larger firms, or [AI for Science and Collaborative EU Projects](https://www.eurohpc-ju.europa.eu/eurohpc-ju-call-proposals-ai-science-and-collaborative-eu-projects_en) if you are already part of a Horizon Europe or Digital Europe project.

### Confirm eligibility and apply

Email access@eurohpc-ju.europa.eu to confirm eligibility before writing a full proposal, or to request a commercial quote. Questions about AI Factory modes go to aif.access@eurohpc-ju.europa.eu ([AI Factories terms of reference](https://eurohpc-ju.europa.eu/document/bd7aa666-bdf3-4436-b5ec-0b34a781e817_en), §7). Submit applications for all non-commercial routes through the [EuroHPC access portal](https://access.eurohpc-ju.europa.eu/).

### Check data governance and software licences

EuroHPC systems are located in Germany (JUPITER), Finland (LUMI), Italy (Leonardo), Spain (MareNostrum 5), Sweden (Arrhenius), Luxembourg (MeluXina), Czechia (Karolina), Portugal (Deucalion), Slovenia (Vega), and Bulgaria (Discoverer). Before transferring client data, personal data, code, models, or technical data to Europe, verify customer contracts, data-protection obligations, export controls, and software licence terms.

### Plan technical readiness and timelines

LUMI uses AMD GPUs, while the remaining machines run NVIDIA GPUs. JUPITER, Arrhenius's Grace Hopper nodes, and MareNostrum 5's GB200 nodes use Arm CPUs, so check any x86-only dependencies early.

Regular and Extreme Scale proposals require scaling data from the target system, typically gathered through a free Benchmark allocation ([technical guidelines](https://www.eurohpc-ju.europa.eu/document/download/7ac29264-106d-497c-9683-42aec21bf10f_en?filename=Technical_Guidelines%202026_10_12.pdf)). Request that Benchmark allocation two to three months before your target cut-off. Because Regular allocations start four to five months after the cut-off, budget six to eight months from initial request to production runs.

### Academic collaboration and user support

The industry track strongly encourages academic collaborators (Regular Access terms of reference). A joint project with a U of T group requires a research agreement negotiated by U of T's [Innovations & Partnerships Office](https://research.utoronto.ca/research-innovation-agreements/who-can-negotiate-research-innovation-agreements) to establish IP and publication terms—reach out to carte@utoronto.ca to discuss a partnership.

For technical onboarding, the [AI Factories](https://www.eurohpc-ju.europa.eu/ai-factories_en) provide user support and training, and European subsidiaries can also draw on their national HPC competence centre ([European Commission](https://digital-strategy.ec.europa.eu/en/policies/high-performance-computing-joint-undertaking)).

## Further reading

- [AI Factories access modes](https://eurohpc-ju.europa.eu/ai-factories/ai-factories-access-modes_en) and [Large Scale Access](https://www.eurohpc-ju.europa.eu/large-scale-access-ai-factories_en)
- [AI Factories FAQ](https://eurohpc-ju.europa.eu/ai-factories/faqs-ai-factories_en)
- [AI Factories terms of reference](https://eurohpc-ju.europa.eu/document/bd7aa666-bdf3-4436-b5ec-0b34a781e817_en) for industrial innovation
- [EuroHPC access policy](https://www.eurohpc-ju.europa.eu/document/download/30614065-6dd6-4206-8065-fc97948e5e2c_en?filename=EuroHPC%20JU%20Access%20Policy%20-%20Version%202025.12.pdf) (PDF; see §3.3 for industry access and §5.4 for commercial access; check the [access policy and FAQ page](https://www.eurohpc-ju.europa.eu/supercomputers/supercomputers-access-policy-and-faq_en) for the latest version)
- [Regular Access terms of reference](https://www.eurohpc-ju.europa.eu/document/download/58936742-23a9-49b2-ad40-39de8356705f_en?filename=Regular%20Access%20-%20Terms%20of%20Reference.pdf) (PDF; see §2.2 for the industry track)
- [Council Regulation (EU) 2021/1173](https://eur-lex.europa.eu/eli/reg/2021/1173/oj) (see Article 18 for commercial access)
- [EU SME definition](https://single-market-economy.ec.europa.eu/smes/sme-fundamentals/sme-definition_en) and the Commission's [SME user guide](https://ec.europa.eu/docsroom/documents/42903/attachments/1/translations/en/renditions/pdf) (PDF)
- [Canada in EuroHPC: a guide for U of T researchers](/blog/canada-in-eurohpc-uoft-researchers)
