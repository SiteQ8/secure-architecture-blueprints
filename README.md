# <img src="about/mark.svg" width="36" height="36" alt="" align="center"> Secure Architecture Blueprints

<!-- film -->
![Ten seconds of the blueprints: a search for HSM finds the payment platform, and its first three flows are followed one by one on the drawing](about/flow.gif)

Start your design from a bank, a plant or a payment platform drawn with its controls.

**[How it works](https://github.3li.info/secure-architecture-blueprints/)** | [بالعربية](#بالعربية)
<!-- /film -->

Four reference architectures to start a design from: a bank, an industrial site, a cloud service and a payment platform. Each shows its zones, every flow between them, where the controls sit, and what the drawing leaves out.

## Open it

It is one page, with no dependencies and nothing to build. Clone the repository, or download it as a ZIP file, and open `index.html` in a browser:

```
git clone https://github.com/SiteQ8/secure-architecture-blueprints.git
```

## The blueprints

| Blueprint | What it shows | Measured by |
|---|---|---|
| **Banking zero trust** | The mobile and web channels of a retail bank, from the internet to the ledger, with mTLS from the gateway inward | PCI DSS, SOC 2, NIST CSF |
| **OT and building management** | A plant or a building in the levels of the Purdue model, with an industrial DMZ between the office and the controllers | IEC 62443, NIST CSF |
| **Cloud native SaaS** | A service for other companies on the managed services of AWS, with no servers of its own | SOC 2, ISO/IEC 27001 |
| **Payment platform** | Card payments where the card number stops at the tokenization API and the HSM | PCI DSS |

Two of them come with files to begin with, also in the [`files`](files) folder: an [API gateway in Terraform](files/api-gateway.tf) and a [Kubernetes network policy](files/network-policy.yaml) for the bank, and a [runbook for changing the master key of the HSM](files/master-key-change.md) for the payment platform.

## How to use it

1. Choose a blueprint and read what it leaves out first. That is the part you have to add.
2. Press a number in the list of flows, or on the drawing, to follow that flow alone.
3. Search for a component, a protocol or a framework, such as `mTLS`, `HSM` or `ISO`, to see which blueprints use it and where.
4. Save the drawing as SVG, or the whole blueprint as Markdown, and carry on in your own design document.

## The controls

Five controls carry these designs. The page says where each one sits in each blueprint, and this is where the frameworks ask for them:

| Control | NIST SP 800-53 Rev. 5 | ISO/IEC 27001:2022 | SOC 2 criteria | PCI DSS 4.0.1 | IEC 62443-3-3 |
|---|---|---|---|---|---|
| Second factor | IA-2(1), IA-2(2) | A.8.5 | CC6.1, CC6.6 | 8.4 | SR 1.1 RE 2 |
| Segmentation | SC-7 | A.8.22 | CC6.1, CC6.6 | 1.3, 1.4 | SR 5.1, SR 5.2 |
| Encryption at rest | SC-28(1) | A.8.24 | CC6.1 | 3.5 | SR 4.1 |
| Encryption in transit | SC-8(1) | A.8.24 | CC6.7 | 4.2 | SR 3.1, SR 4.1 |
| Central audit log | AU-2, AU-6(4), AU-9 | A.8.15 | CC7.2 | 10.2, 10.3 | SR 2.8 RE 1, SR 3.9 |

## Add a blueprint or change one

Everything is in [`blueprints.js`](blueprints.js): the zones, the components, the flows, where each control sits, and the files. The sheet is 1200 wide and 470 high, and a component is placed by its middle. A flow is one line:

```js
['transactions', 'vault', 'mTLS', 'A card number exchanged for a token, over gRPC'],
```

`node --test` checks that every component stands inside its zone, that every flow joins two that exist, and that the files and the clauses are the same everywhere.

## Limits

These are starting points. The organisations are made up, the files are examples that need your names and your review, and nothing here certifies that a system meets a framework. Check the edition your assessor uses before you quote a clause.

## Which tool for what

| You want | Use |
|---|---|
| A design to start from, by sector | These blueprints |
| The patterns a system of yours needs, from a few questions about it | [Bunyan](https://github.com/SiteQ8/Bunyan) |
| To draw your own design and list its threats | [SecureArch](https://github.com/SiteQ8/SecureArch) |
| To write a design as text and learn where it is weak | [Mimar](https://github.com/SiteQ8/Mimar) |
| To see why a control matters, step by step | [Security Architecture Motion Lab](https://github.com/SiteQ8/security-architecture-motion-lab) |

<!-- about -->
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

The financial services chapter of my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/), explains how tokens keep card numbers out of most systems, and the payment platform is that idea drawn. The plant stands on the levels of the chapter on critical infrastructure.

Secure Architecture Blueprints is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## بالعربية

<!-- film-ar -->
ابدأ تصميمك من بنك أو مصنع أو منصة دفع مرسومة بضوابطها.

**[شرحها](https://github.3li.info/secure-architecture-blueprints/ar/)**
<!-- /film-ar -->

<a href="https://gulfcyber.3li.info/"><img src="about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

في فصل المعمارية الأمنية من كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/) دراسة حالة عن بنك يطلق تطبيق هاتف، ومخطط البنك هنا هو الرسم الذي تبدأ به مراجعة مثلها، ومخطط المصنع يتبع مستويات نموذج بيردو كما شرحتها في فصل الأنظمة الصناعية.

&rlm;Secure Architecture Blueprints من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT. See [LICENSE](LICENSE).
