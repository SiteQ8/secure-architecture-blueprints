<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="about/logo-dark.svg">
    <img src="about/logo.svg" height="84" alt="Secure Architecture Blueprints">
  </picture>
</p>
<!-- /logo -->

# Secure Architecture Blueprints

Four reference architectures to start a design from: a bank, an industrial site, a cloud service and a payment platform. Each shows its zones, every flow between them, where the controls sit, and what the drawing leaves out.

![The banking blueprint: four zones from the internet to the data, with seven numbered flows between their components](screenshot.png)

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
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

Secure Architecture Blueprints is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Each blueprint names what it leaves out. When one of those gaps is drawn, such as the way a vendor connects to a plant, the drawing goes into the chapter with a paragraph that explains it. It adds:

- Five controls, with the clause that asks for each in ISO/IEC 27001:2022, PCI DSS 4.0.1 and three other frameworks (chapter 4, Laws, Regulations, and Standards)
- The steps for changing the master key of a payment HSM, with three custodians and none of them holding the whole key (chapter 7, Cryptography and Trust Infrastructure)
- An industrial site in the levels of the Purdue model, where no flow crosses two boundaries (chapter 14, Critical Infrastructure and Operational Technology)
- The digital channels of an invented bank, with a number, a protocol and a purpose for every flow (chapter 17, Financial Services Security)

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

أربع معماريات مرجعية يبدأ منها تصميم نظام جديد، لبنك ومنشأة صناعية وخدمة سحابية ومنصة مدفوعات، وفي كل منها المناطق والتدفقات ومواضع الضوابط وما لم يدخل في الرسم.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

كل مخطط يذكر ما لم يرسم فيه، فإذا رسم أحد هذه النواقص، مثل طريق المورد إلى المنشأة الصناعية، انتقل الرسم إلى الفصل مع فقرة تشرحه.

- خمسة ضوابط ورقم البند الذي يطلب كلا منها في ISO/IEC 27001:2022 وPCI DSS 4.0.1 وثلاثة أطر أخرى (الفصل 4، الحوكمة والسياسات والأطر والامتثال)
- خطوات تغيير المفتاح الرئيسي في وحدة أمن العتاد (HSM)، بحضور ثلاثة من حملة المفاتيح لا يحمل أحدهم المفتاح كاملا (الفصل 5، التشفير)
- معمارية منشأة صناعية بمستويات نموذج بيردو، لا يعبر فيها أي تدفق حدين متتاليين (الفصل 12، أمن الأنظمة الصناعية وإنترنت الأشياء)
- معمارية القنوات الرقمية في بنك مختلق، لكل تدفق فيها رقم وبروتوكول وغرض (الفصل 13، المعمارية الأمنية)

<br clear="both">

</div>
<!-- /about -->

## License

MIT. See [LICENSE](LICENSE).
