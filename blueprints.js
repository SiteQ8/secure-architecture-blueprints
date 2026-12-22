// The four blueprints, the controls and the files. The sheet is 1200 wide and 470 high, and a node is placed by its middle.
// A flow is [from, to, protocol, what passes]. `where` says where a control sits in that design.
const FRAMEWORKS = [
  ['nist', 'NIST SP 800-53 Rev. 5'],
  ['iso', 'ISO/IEC 27001:2022'],
  ['soc2', 'SOC 2 criteria'],
  ['pci', 'PCI DSS 4.0.1'],
  ['iec', 'IEC 62443-3-3'],
];

const CONTROLS = [
  { id: 'CTL-ID-01', name: 'Second factor', ask: 'Every administrator signs in with a second factor, and so does anyone before a high-risk operation.', nist: 'IA-2(1), IA-2(2)', iso: 'A.8.5', soc2: 'CC6.1, CC6.6', pci: '8.4', iec: 'SR 1.1 RE 2' },
  { id: 'CTL-NET-01', name: 'Segmentation', ask: 'A workload can reach only what it needs, and the network enforces it.', nist: 'SC-7', iso: 'A.8.22', soc2: 'CC6.1, CC6.6', pci: '1.3, 1.4', iec: 'SR 5.1, SR 5.2' },
  { id: 'CTL-DAT-01', name: 'Encryption at rest', ask: 'Sensitive data is encrypted where it is stored, with AES-256 or its equal.', nist: 'SC-28(1)', iso: 'A.8.24', soc2: 'CC6.1', pci: '3.5', iec: 'SR 4.1' },
  { id: 'CTL-DAT-02', name: 'Encryption in transit', ask: 'Data that crosses a network you do not control travels over TLS 1.2 or later.', nist: 'SC-8(1)', iso: 'A.8.24', soc2: 'CC6.7', pci: '4.2', iec: 'SR 3.1, SR 4.1' },
  { id: 'CTL-LOG-01', name: 'Central audit log', ask: 'Security events go to one place where nobody can change them.', nist: 'AU-2, AU-6(4), AU-9', iso: 'A.8.15', soc2: 'CC7.2', pci: '10.2, 10.3', iec: 'SR 2.8 RE 1, SR 3.9' },
];

const BLUEPRINTS = [
  {
    id: 'banking', name: 'Banking zero trust', sector: 'Banking', measured: ['PCI DSS', 'SOC 2', 'NIST CSF'], tags: ['Kubernetes', 'micro segmentation'],
    text: 'The mobile and web channels of a retail bank. Nothing is trusted for being inside: every service shows a certificate, and the data stands in a zone that only the applications can reach.',
    zones: [
      { id: 'out', name: 'Internet', text: 'Not trusted', x: 36, y: 28, w: 240, h: 414, out: true },
      { id: 'dmz', name: 'DMZ', text: 'The only way in', x: 332, y: 28, w: 240, h: 414 },
      { id: 'app', name: 'Applications', text: 'Accounts and transactions', x: 628, y: 28, w: 240, h: 414 },
      { id: 'data', name: 'Data', text: 'Opens to applications only', x: 924, y: 28, w: 240, h: 414 },
    ],
    nodes: [
      { id: 'client', zone: 'out', x: 156, y: 255, icon: 'person', label: 'Mobile and web' },
      { id: 'waf', zone: 'dmz', x: 452, y: 180, icon: 'shield', label: 'WAF and gateway' },
      { id: 'idp', zone: 'dmz', x: 452, y: 330, icon: 'key', label: 'Identity provider' },
      { id: 'accounts', zone: 'app', x: 748, y: 180, icon: 'server', label: 'Accounts' },
      { id: 'transactions', zone: 'app', x: 748, y: 330, icon: 'server', label: 'Transactions' },
      { id: 'ledger', zone: 'data', x: 1044, y: 180, icon: 'data', label: 'Core ledger' },
      { id: 'vault', zone: 'data', x: 1044, y: 330, icon: 'data', label: 'Token vault' },
    ],
    flows: [
      ['client', 'waf', 'TLS 1.3', 'Requests from the apps, over HTTPS'],
      ['client', 'idp', 'TLS 1.3', 'Sign-in, over OpenID Connect'],
      ['waf', 'accounts', 'mTLS', 'Calls to the account service'],
      ['waf', 'transactions', 'mTLS', 'Calls to the transaction service'],
      ['accounts', 'ledger', 'mTLS', 'Queries, in SQL'],
      ['transactions', 'ledger', 'mTLS', 'Entries, in SQL'],
      ['transactions', 'vault', 'mTLS', 'A card number exchanged for a token, over gRPC'],
    ],
    where: {
      'CTL-ID-01': 'At the identity provider, for every administrator and before a payment.',
      'CTL-NET-01': 'Around each zone. A network policy lets the applications, and nothing else, reach the databases.',
      'CTL-DAT-01': 'In the core ledger and the token vault.',
      'CTL-DAT-02': 'On all seven flows: TLS from the apps, mTLS from the gateway inward.',
      'CTL-LOG-01': 'From every component to a SIEM outside these zones, which is not drawn.',
    },
    missing: 'Where the keys of the vault are kept, how administrators get in, and the second data centre.',
    files: ['api-gateway.tf', 'network-policy.yaml'],
  },
  {
    id: 'ot', name: 'OT and building management', sector: 'Infrastructure', measured: ['IEC 62443', 'NIST CSF'], tags: ['OT', 'BMS', 'SCADA', 'Purdue model'],
    text: 'A plant or a building, in the levels of the Purdue model. The office reads the data from a historian in an industrial DMZ, and nothing in the office talks to a controller.',
    zones: [
      { id: 'office', name: 'Enterprise', text: 'Level 4', x: 36, y: 28, w: 240, h: 414, out: true },
      { id: 'idmz', name: 'Industrial DMZ', text: 'Level 3.5', x: 332, y: 28, w: 240, h: 414 },
      { id: 'supervision', name: 'Supervision', text: 'Levels 2 and 3', x: 628, y: 28, w: 240, h: 414 },
      { id: 'control', name: 'Control', text: 'Levels 0 and 1', x: 924, y: 28, w: 240, h: 414 },
    ],
    nodes: [
      { id: 'desk', zone: 'office', x: 156, y: 180, icon: 'person', label: 'Office computers' },
      { id: 'fw', zone: 'idmz', x: 452, y: 180, icon: 'shield', label: 'IT and OT firewall' },
      { id: 'historian', zone: 'idmz', x: 452, y: 340, icon: 'data', label: 'Data historian' },
      { id: 'scada', zone: 'supervision', x: 748, y: 340, icon: 'eye', label: 'SCADA server' },
      { id: 'plc', zone: 'control', x: 1044, y: 340, icon: 'server', label: 'Controllers' },
    ],
    flows: [
      ['desk', 'fw', 'HTTPS, RDP', 'Reports, and remote sessions that end in the DMZ'],
      ['fw', 'historian', 'SQL', 'Readings, for reports'],
      ['scada', 'historian', 'OPC UA', 'Readings, pushed outward'],
      ['scada', 'plc', 'Modbus/TCP', 'Polling and commands'],
    ],
    where: {
      'CTL-ID-01': 'On the remote sessions that end in the DMZ.',
      'CTL-NET-01': 'At the firewall, and between supervision and control. No flow crosses two boundaries. Modbus has no authentication and no encryption, so the edge of the control zone is what protects it.',
      'CTL-LOG-01': 'From the firewall, the historian and the SCADA server, collected without a new path inward.',
    },
    missing: 'The safety system, and the way a vendor connects from outside. Both need a drawing of their own.',
    files: [],
  },
  {
    id: 'saas', name: 'Cloud native SaaS', sector: 'Cloud', measured: ['SOC 2', 'ISO/IEC 27001'], tags: ['AWS', 'serverless', 'B2B', 'Lambda', 'DynamoDB'],
    text: 'A service for other companies, built on the managed services of one cloud. There are no servers to patch, so the care goes to identities, permissions and settings.',
    zones: [
      { id: 'net', name: 'Internet', text: 'Any source', x: 36, y: 28, w: 240, h: 414, out: true },
      { id: 'edge', name: 'Edge', text: 'Web rules and the API', x: 332, y: 28, w: 240, h: 414 },
      { id: 'compute', name: 'Compute', text: 'Functions, no servers', x: 628, y: 28, w: 240, h: 414 },
      { id: 'data', name: 'Data', text: 'Managed services', x: 924, y: 28, w: 240, h: 414 },
    ],
    nodes: [
      { id: 'tenant', zone: 'net', x: 156, y: 180, icon: 'person', label: 'Customer' },
      { id: 'cdn', zone: 'edge', x: 452, y: 180, icon: 'shield', label: 'CloudFront, WAF' },
      { id: 'api', zone: 'edge', x: 452, y: 340, icon: 'net', label: 'API Gateway' },
      { id: 'logic', zone: 'compute', x: 748, y: 340, icon: 'code', label: 'Business logic' },
      { id: 'table', zone: 'data', x: 1044, y: 340, icon: 'data', label: 'Tenant data' },
    ],
    flows: [
      ['tenant', 'cdn', 'HTTPS', 'Pages and API calls'],
      ['cdn', 'api', 'HTTPS', 'API calls that passed the web rules'],
      ['api', 'logic', 'IAM', 'Starts a function'],
      ['logic', 'table', 'IAM over TLS', 'Reads and writes'],
    ],
    where: {
      'CTL-ID-01': 'For the people who run the platform, and offered to customers when they sign in.',
      'CTL-DAT-01': 'In the tenant data, with a key you manage.',
      'CTL-DAT-02': 'On every flow, including the calls between managed services.',
      'CTL-LOG-01': 'From the edge, the API and the cloud account itself.',
    },
    missing: 'How one tenant is kept apart from another inside the table. Decide that before anything else.',
    files: [],
  },
  {
    id: 'payments', name: 'Payment platform', sector: 'Fintech', measured: ['PCI DSS'], tags: ['HSM', 'Kafka', 'events', 'cards'],
    text: 'Card payments at a high rate. The card number stops at the tokenization API and the HSM behind it, and everything after them works with a token, so few systems ever hold card data.',
    zones: [
      { id: 'ext', name: 'Merchants', text: 'Outside', x: 36, y: 28, w: 240, h: 414, out: true },
      { id: 'ingress', name: 'Payment ingress', text: 'Where the card number stops', x: 332, y: 28, w: 240, h: 414 },
      { id: 'crypto', name: 'Crypto boundary', text: 'Keys never leave it', x: 628, y: 28, w: 536, h: 190 },
      { id: 'core', name: 'Core processing', text: 'Works with tokens', x: 628, y: 252, w: 536, h: 190 },
    ],
    nodes: [
      { id: 'merchant', zone: 'ext', x: 156, y: 240, icon: 'globe', label: 'Merchant gateway' },
      { id: 'token', zone: 'ingress', x: 452, y: 240, icon: 'server', label: 'Tokenization API' },
      { id: 'hsm', zone: 'crypto', x: 1044, y: 140, icon: 'key', label: 'Payment HSM' },
      { id: 'bus', zone: 'core', x: 748, y: 368, icon: 'net', label: 'Event bus' },
      { id: 'ledger', zone: 'core', x: 1044, y: 368, icon: 'data', label: 'Ledger service' },
    ],
    flows: [
      ['merchant', 'token', 'TLS 1.3', 'Card data'],
      ['token', 'hsm', 'IPsec', 'The card number to encrypt, and the token back'],
      ['token', 'bus', 'TLS', 'The payment, with its token'],
      ['bus', 'ledger', 'TLS', 'The payment, to be booked'],
    ],
    where: {
      'CTL-ID-01': 'For everyone who can reach the ingress or the HSM.',
      'CTL-NET-01': 'Around the ingress and the HSM. Core processing connects to them, so it is still assessed, but it holds no card number.',
      'CTL-DAT-01': 'In the ledger, and on the event bus, which keeps its messages on disk.',
      'CTL-DAT-02': 'On all four flows.',
      'CTL-LOG-01': 'From every component, with no card number in the records.',
    },
    missing: 'Settlement, disputes and the link to the card schemes.',
    files: ['master-key-change.md'],
  },
];

// The same text as in the files folder, so the page works when it is opened from a disk. The test compares the two.
const FILES = {
  'api-gateway.tf': { kind: 'Terraform', text: 'The API that the channels call: one web origin, and the identity provider whose tokens it accepts.', body: `# The way in for the mobile and web channels.
# AWS WAF does not attach to an HTTP API, so CloudFront with the web ACL stands in front of it,
# and the default address of the API is switched off. Your own domain for the API can still be called
# directly, so let CloudFront add a secret header, and refuse a call that comes without it.

resource "aws_apigatewayv2_api" "banking" {
  name                         = "banking-core-api"
  protocol_type                = "HTTP"
  disable_execute_api_endpoint = true

  cors_configuration {
    allow_origins = ["https://banking.example.com"]
    allow_methods = ["GET", "POST"]
    allow_headers = ["authorization", "content-type"]
    max_age       = 300
  }
}

# The identity provider whose tokens are accepted. A route that does not name this authorizer is open to everyone.
resource "aws_apigatewayv2_authorizer" "oidc" {
  api_id           = aws_apigatewayv2_api.banking.id
  name             = "identity-provider"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]

  jwt_configuration {
    issuer   = "https://id.banking.example.com"
    audience = ["banking-core-api"]
  }
}
` },
  'network-policy.yaml': { kind: 'Kubernetes policy', text: 'Lets the application zone, and nothing else, open the database port.', body: `# Only the application namespaces may open the database port. Everything else is refused.
# It needs a network plugin that enforces NetworkPolicy.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-app-to-data
  namespace: secure-data
spec:
  podSelector:
    matchLabels:
      tier: database
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              tier: application
      ports:
        - protocol: TCP
          port: 5432
` },
  'master-key-change.md': { kind: 'Runbook', text: 'How the master key of the HSM is changed, by three custodians.', body: `# Changing the master key of a payment HSM

A starting point. The manual of your HSM decides the exact commands and their order.

## Before you start

- The change is approved, with the date, the room and the people named in it.
- Three key custodians are present, each with their own smart card and PIN.
- The secondary HSM is reachable and in step with the primary.

## Steps

1. Switch off automatic failover, so the two HSMs never run under different keys.
2. Each custodian signs in to the primary HSM with their own card and PIN.
3. Generate the new master key inside the HSM and write down its check value.
4. Write one component of the key to each custodian's card. Nobody holds two.
5. Load the components into the secondary HSM and compare the check value.
6. Encrypt the working keys again under the new master key.
7. Switch failover on again.
8. Process a test payment on each HSM and read the logs.
9. Seal the cards, sign the record, and destroy the old components when their time is over.

## If it goes wrong

Until step 6 the old master key still works. Stop, go back to it, and leave failover off until both HSMs show the same check value.
` },
};

// Where a search lands on the sheet: the middle of the first component with that word in its name, or of the first flow that carries it.
function seat(b, word) {
  const has = (s) => s.toLowerCase().includes(word.toLowerCase()), at = (id) => b.nodes.find((n) => n.id === id).x;
  const n = b.nodes.find((x) => has(x.label)), f = b.flows.find((x) => has(x.slice(2).join(' ')));
  return n ? n.x : f ? (at(f[0]) + at(f[1])) / 2 : null;
}

if (typeof module !== 'undefined') module.exports = { FRAMEWORKS, CONTROLS, BLUEPRINTS, FILES, seat };
