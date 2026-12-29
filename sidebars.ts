import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    "intro",
    {
      "type": "category",
      "label": "Start Here",
      "collapsed": false,
      "items": [
        "getting-started/overview",
        "getting-started/documentation-map",
        "getting-started/your-first-integration"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/getting-started",
        "title": "Start Here",
        "description": "What the platform is made of, and how this documentation is organized."
      }
    },
    {
      "type": "category",
      "label": "Tutorials",
      "collapsed": true,
      "items": [
        "getting-started/quick-start",
        {
          "type": "category",
          "label": "Orders API Tutorial",
          "collapsed": true,
          "items": [
            "tutorial/overview",
            "tutorial/first-integration",
            "tutorial/deploy",
            "tutorial/configure",
            "tutorial/trust",
            "tutorial/scale",
            "tutorial/storage",
            "tutorial/from-git",
            "tutorial/expose",
            "tutorial/secure",
            "tutorial/observe",
            "tutorial/production"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/tutorial",
            "title": "Orders API Tutorial",
            "description": "One example taken from an inline route to a secured, observed API in production."
          }
        },
        "projects/create-first-integration",
        "infra/cli-tutorial/deploy-a-first-integration-with-the-rmia-cli"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/tutorials",
        "title": "Tutorials",
        "description": "Lessons that take a first integration from its source to a running, exposed service."
      }
    },
    {
      "type": "category",
      "label": "How-to Guides",
      "collapsed": true,
      "items": [
        {
          "type": "category",
          "label": "Run and Configure Integrations",
          "collapsed": true,
          "items": [
            "guides/create-an-integration",
            "guides/deploy-an-integration",
            "guides/monitor-an-integration",
            "runtime/trust-private-certificates",
            "runtime/settings/configuration",
            "runtime/settings/resources",
            "runtime/settings/environment",
            "runtime/settings/compute",
            "runtime/settings/jvm",
            "runtime/settings/build",
            "runtime/settings/health-probes",
            "runtime/settings/scaling",
            "runtime/settings/deployment",
            "runtime/settings/affinity",
            "runtime/settings/volumes",
            "runtime/settings/container"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/runtime/settings",
            "title": "Run and Configure Integrations",
            "description": "Create, deploy and configure integrations: one page per goal."
          }
        },
        {
          "type": "category",
          "label": "Expose and Secure APIs",
          "collapsed": true,
          "items": [
            "guides/expose-an-api",
            "guides/secure-an-api",
            "auth/protect-api-with-jwt",
            "auth/configure-oidc",
            "api-manager/policy-tasks/api-key",
            "api-manager/policy-tasks/basic-auth",
            "api-manager/policy-tasks/jwt",
            "api-manager/policy-tasks/external-auth",
            "api-manager/policy-tasks/cors",
            "api-manager/policy-tasks/ip-rules",
            "api-manager/policy-tasks/rate-limit",
            "api-manager/policy-tasks/timeout",
            "api-manager/policy-tasks/retry",
            "api-manager/policy-tasks/circuit-breaker",
            "api-manager/policy-tasks/load-balancing",
            "api-manager/policy-tasks/custom-lua",
            "api-manager/policy-tasks/client-traffic",
            "api-manager/policy-tasks/backend-tls",
            "api-manager/policy-tasks/headers",
            "api-manager/policy-tasks/url-rewrite"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/api-manager/policy-tasks",
            "title": "Expose and Secure APIs",
            "description": "Expose, secure and shape the traffic of an API: one page per goal."
          }
        },
        {
          "type": "category",
          "label": "Repositories and Schemas",
          "collapsed": true,
          "items": [
            "projects/tasks/connect-a-git-provider",
            "projects/tasks/create-a-repository",
            "projects/tasks/create-from-a-template",
            "projects/tasks/edit-in-the-web-ide",
            "projects/tasks/create-a-release",
            "projects/tasks/share-as-a-template",
            "projects/tasks/create-a-schema",
            "projects/tasks/add-a-schema-version",
            "projects/tasks/manage-a-team"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/projects/tasks",
            "title": "Repositories and Schemas",
            "description": "Repositories, releases, templates, schemas and teams."
          }
        },
        {
          "type": "category",
          "label": "Run Your Own k3s Cluster",
          "collapsed": true,
          "items": [
            "infra/tasks/register-a-k3s-cluster",
            "infra/tasks/join-a-cluster-through-a-tunnel",
            "infra/tasks/add-a-k3s-node",
            "infra/tasks/check-upgrade-or-remove-a-cluster",
            "infra/tasks/install-the-remote-side-of-a-private-link"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/infra/tasks",
            "title": "Run Your Own k3s Cluster",
            "description": "Turn a server you operate into a runtime plane with the rmia CLI."
          }
        },
        {
          "type": "category",
          "label": "Work from the Command Line",
          "collapsed": true,
          "items": [
            "infra/tasks/install-the-rmia-cli",
            "infra/cli-tasks/inspect-the-application-of-an-environment-part",
            "infra/cli-tasks/create-and-fetch-a-project",
            "infra/cli-tasks/run-camel-routes-locally-with-the-camel-addon"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/infra/cli-tasks",
            "title": "Work from the Command Line",
            "description": "Read and build what the console shows, with the rmia CLI."
          }
        },
        {
          "type": "category",
          "label": "Connect AI Agents over MCP",
          "collapsed": true,
          "items": [
            "infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server",
            "infra/agent-tasks/connect-visual-studio-code-to-the-hosted-mcp-server",
            "infra/agent-tasks/serve-rmia-commands-to-a-local-agent",
            "infra/agent-tasks/give-a-shell-agent-the-rmia-skill"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/infra/agent-tasks",
            "title": "Connect AI Agents over MCP",
            "description": "Let an AI agent read and change the platform with your rights, through MCP or the rmia CLI."
          }
        },
        {
          "type": "category",
          "label": "Query Telemetry and Alert",
          "collapsed": true,
          "items": [
            "monitoring/tasks/search-logs",
            "monitoring/tasks/read-metrics",
            "monitoring/tasks/follow-a-trace",
            "monitoring/tasks/build-a-dashboard",
            "monitoring/tasks/create-an-alert",
            "monitoring/tasks/schedule-a-report"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/monitoring/tasks",
            "title": "Query Telemetry and Alert",
            "description": "Logs, metrics, traces, dashboards, alerts and reports."
          }
        },
        {
          "type": "category",
          "label": "Use the Asset Catalog",
          "collapsed": true,
          "items": [
            "library/tasks/find-an-asset",
            "library/tasks/publish-an-asset",
            "library/tasks/manage-versions"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/library/tasks",
            "title": "Use the Asset Catalog",
            "description": "Find, publish and version assets."
          }
        },
        {
          "type": "category",
          "label": "Manage Users and Access",
          "collapsed": true,
          "items": [
            "access/tasks/invite-a-user",
            "access/tasks/grant-access-on-a-project",
            "access/tasks/lock-or-remove-a-user",
            "access/tasks/create-a-connected-app",
            "access/tasks/add-an-identity-provider",
            "access/tasks/require-mfa",
            "access/tasks/set-sign-in-rules",
            "access/create-and-manage-roles",
            "access/assign-roles-and-permissions",
            "access/create-user",
            "access/configure-organization-access"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/access/tasks",
            "title": "Manage Users and Access",
            "description": "Users, roles, service accounts, identity providers and sign-in policies."
          }
        },
        {
          "type": "category",
          "label": "Troubleshoot by Area",
          "collapsed": true,
          "items": [
            "troubleshooting/project-manager",
            "projects/troubleshoot-camel-routes",
            "troubleshooting/runtime-manager",
            "troubleshooting/environment-manager",
            "troubleshooting/api-manager",
            "troubleshooting/tokens-and-sign-in",
            "troubleshooting/access-manager",
            "troubleshooting/monitoring"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/troubleshooting",
            "title": "Troubleshoot by Area",
            "description": "Organized by area and by symptom: cause, check, fix."
          }
        }
      ],
      "link": {
        "type": "generated-index",
        "slug": "/guides",
        "title": "How-to Guides",
        "description": "Goal-oriented procedures. You know what you want to do; these pages give the steps."
      }
    },
    {
      "type": "category",
      "label": "Concepts",
      "collapsed": true,
      "items": [
        {
          "type": "category",
          "label": "Integration Fabric",
          "collapsed": true,
          "items": [
            "projects/integration-fabric-architecture",
            "projects/getting-start",
            "projects/use-a-component",
            "projects/create-template",
            "projects/multi-component-integration",
            "library/asset-catalog-model"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/projects",
            "title": "Integration Fabric",
            "description": "Where source lives and how it reaches an environment."
          }
        },
        {
          "type": "category",
          "label": "Integration Runtime",
          "collapsed": true,
          "items": [
            "runtime/getting-start",
            "runtime/how-integrations-run",
            "runtime/integration-groups"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/runtime",
            "title": "Integration Runtime",
            "description": "How an integration is built, run and grouped."
          }
        },
        {
          "type": "category",
          "label": "API Delivery",
          "collapsed": true,
          "items": [
            "api-manager/api-delivery-architecture",
            "api-manager/gateway-exposure",
            "api-manager/getting-start",
            "api-manager/how-requests-are-routed",
            "api-manager/policies",
            "api-manager/api-groups"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/api-manager",
            "title": "API Delivery",
            "description": "How a request reaches a service through a gateway, and what policies do."
          }
        },
        {
          "type": "category",
          "label": "Authentication and Security",
          "collapsed": true,
          "items": [
            "auth/getting-start",
            "security/authentication-vs-authorization",
            "security/api-security",
            "access/organization-and-business-units",
            "access/sign-in-and-identity-model",
            "access/rbac-principles",
            "access/access-design"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/security",
            "title": "Authentication and Security",
            "description": "Who may call an API, who may manage the platform, and how both are enforced."
          }
        },
        {
          "type": "category",
          "label": "Environments and Clusters",
          "collapsed": true,
          "items": [
            "infra/getting-start",
            "infra/runtime-planes",
            "infra/environments",
            "infra/rmia-mcp-server"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/infra",
            "title": "Environments and Clusters",
            "description": "Runtime planes, targets and environments, on any cluster."
          }
        },
        "config-sources/getting-start",
        "monitoring/getting-start"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/concepts",
        "title": "Concepts",
        "description": "Models, architecture and trade-offs behind integrations, APIs, environments, configuration and telemetry."
      }
    },
    {
      "type": "category",
      "label": "Reference",
      "collapsed": true,
      "items": [
        {
          "type": "category",
          "label": "Repositories and Schemas",
          "collapsed": true,
          "items": [
            "projects/repos",
            "projects/create-release",
            "projects/schemas",
            {
              "type": "category",
              "label": "RMIA Template Reference",
              "collapsed": true,
              "link": { "type": "doc", "id": "projects/template-catalog" },
              "items": [
                {
                  "type": "category",
                  "label": "APIs",
                  "collapsed": true,
                  "items": [
                    "projects/templates/rest-to-https",
                    "projects/templates/order-intake-api",
                    "projects/templates/price-aggregator-api",
                    "projects/templates/soap-to-rest-facade"
                  ]
                },
                {
                  "type": "category",
                  "label": "Events and messaging",
                  "collapsed": true,
                  "items": [
                    "projects/templates/timer-http-to-kafka",
                    "projects/templates/kafka-to-https",
                    "projects/templates/cdc-postgres-to-kafka"
                  ]
                },
                {
                  "type": "category",
                  "label": "Files and transfers",
                  "collapsed": true,
                  "items": [
                    "projects/templates/csv-to-database",
                    "projects/templates/sftp-to-sftp",
                    "projects/templates/partner-files-s3"
                  ]
                },
                {
                  "type": "category",
                  "label": "CRM",
                  "collapsed": true,
                  "items": [
                    "projects/templates/lead-capture-api",
                    "projects/templates/contacts-db-to-crm",
                    "projects/templates/crm-webhook-to-kafka",
                    "projects/templates/deal-won-to-erp",
                    "projects/templates/crm-export-to-s3"
                  ]
                },
                {
                  "type": "category",
                  "label": "XML and JSONata",
                  "collapsed": true,
                  "items": [
                    "projects/templates/ubl-invoice-to-erp",
                    "projects/templates/large-xml-feed-to-kafka",
                    "projects/templates/payment-file-iso20022",
                    "projects/templates/xml-content-router",
                    "projects/templates/canonical-order-hub"
                  ]
                },
                {
                  "type": "category",
                  "label": "Salesforce",
                  "collapsed": true,
                  "items": [
                    "projects/templates/salesforce-cdc-to-kafka",
                    "projects/templates/erp-to-salesforce-bulk-upsert"
                  ]
                },
                {
                  "type": "category",
                  "label": "B2B and EDI",
                  "collapsed": true,
                  "items": [
                    "projects/templates/as2-inbound-edi-to-kafka",
                    "projects/templates/kafka-to-as2-outbound"
                  ]
                },
                {
                  "type": "category",
                  "label": "Identity and directory",
                  "collapsed": true,
                  "items": [
                    "projects/templates/directory-lookup-api",
                    "projects/templates/hr-to-ldap-provisioning"
                  ]
                },
                {
                  "type": "category",
                  "label": "Data warehouse",
                  "collapsed": true,
                  "items": [
                    "projects/templates/kafka-to-snowflake",
                    "projects/templates/snowflake-to-salesforce"
                  ]
                },
                {
                  "type": "category",
                  "label": "AI and agents",
                  "collapsed": true,
                  "items": [
                    "projects/templates/mcp-tools-over-https",
                    "projects/templates/assistant-api-with-mcp-tools"
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "category",
          "label": "Integration Runtime",
          "collapsed": true,
          "items": [
            "runtime/integrations",
            "runtime/storages"
          ]
        },
        {
          "type": "category",
          "label": "Gateway and Policies",
          "collapsed": true,
          "items": [
            "api-manager/gateway",
            "api-manager/api-instances",
            "api-manager/upstreams",
            "api-manager/domains",
            "api-manager/reference/security-policy",
            "api-manager/reference/backend-traffic-policy",
            "api-manager/reference/client-traffic-policy",
            "api-manager/reference/lua-policy",
            "api-manager/reference/route-filters"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/api-manager/reference",
            "title": "Gateway and Policies",
            "description": "Gateways, API instances, and every parameter of every policy."
          }
        },
        {
          "type": "category",
          "label": "Auth Gateway",
          "collapsed": true,
          "items": [
            "auth/auth-gateway",
            "auth/client-lists"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/auth",
            "title": "Auth Gateway",
            "description": "The identity provider of an environment, compatible with OpenID Connect and JWT, and its OAuth clients."
          }
        },
        {
          "type": "category",
          "label": "Environment Services",
          "collapsed": true,
          "items": [
            "infra/targets",
            "infra/integration-engine",
            {
              "type": "category",
              "label": "Log Exporter",
              "collapsed": true,
              "link": { "type": "doc", "id": "infra/log-exporter" },
              "items": [
                "infra/log-destinations/options",
                "infra/log-destinations/kafka",
                "infra/log-destinations/elasticsearch",
                "infra/log-destinations/opensearch",
                "infra/log-destinations/loki",
                "infra/log-destinations/splunk-hec",
                "infra/log-destinations/datadog",
                "infra/log-destinations/http",
                "infra/log-destinations/openobserve"
              ]
            },
            "infra/network",
            "infra/private-links",
            "infra/rmia-cli"
          ]
        },
        {
          "type": "category",
          "label": "Secret Manager",
          "collapsed": true,
          "items": [
            "config-sources/secrets",
            "config-sources/configs",
            "config-sources/templates",
            "infra/secret-service"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/config-sources",
            "title": "Secret Manager",
            "description": "Secrets, property files and certificates of a business unit, their templates and the environments they are distributed to."
          }
        },
        {
          "type": "category",
          "label": "Telemetry Views",
          "collapsed": true,
          "items": [
            "monitoring/home",
            "monitoring/logs",
            "monitoring/metrics",
            "monitoring/traces"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/monitoring",
            "title": "Telemetry Views",
            "description": "The views of RMIA Observe and the series they read."
          }
        },
        {
          "type": "category",
          "label": "Asset Catalog",
          "collapsed": true,
          "items": [
            "library/assets",
            "library/templates"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/library",
            "title": "Asset Catalog",
            "description": "The asset catalog."
          }
        },
        {
          "type": "category",
          "label": "Access Control",
          "collapsed": true,
          "items": [
            "access/users",
            "access/authorizations",
            "access/connected-apps",
            "access/identity-providers",
            "access/mfa-policy",
            "access/settings"
          ],
          "link": {
            "type": "generated-index",
            "slug": "/access",
            "title": "Access Control",
            "description": "The screens of Access Manager."
          }
        }
      ],
      "link": {
        "type": "generated-index",
        "slug": "/reference",
        "title": "Reference",
        "description": "Parameters, defaults, limits and states of every object of the platform."
      }
    },
    {
      "type": "category",
      "label": "Event Streams",
      "collapsed": true,
      "items": [
        "messaging/getting-start",
        "messaging/create-cluster",
        "messaging/throughput",
        "messaging/clusters",
        "messaging/users",
        "messaging/topics",
        "infra/event-streams"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/messaging",
        "title": "RMIA Event Streams",
        "description": "Kafka clusters in an environment, with their users and their topics: how they work, how to create one, and every setting."
      }
    },
    {
      "type": "category",
      "label": "Agent Router",
      "collapsed": true,
      "items": [
        "agent-router/getting-start",
        "agent-router/create-a-gateway",
        "agent-router/require-a-token",
        "agent-router/add-a-fallback-provider",
        "agent-router/publish-an-mcp-server",
        "agent-router/gateways",
        "agent-router/providers",
        "agent-router/models",
        "agent-router/tool-servers",
        "agent-router/access",
        "agent-router/metrics"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/agent-router",
        "title": "RMIA Agent Router",
        "description": "One address for AI models and MCP servers in an environment: how it works, how to put a gateway into service, and every setting."
      }
    },
    {
      "type": "category",
      "label": "Migration from MuleSoft",
      "collapsed": true,
      "items": [
        "migration/migrate-a-mule-flow-to-a-camel-integration",
        "migration/api-led-layers-and-rmia-roles"
      ],
      "link": {
        "type": "generated-index",
        "slug": "/migration",
        "title": "Migration from MuleSoft",
        "description": "Move Mule flows to Apache Camel integrations, and translate the layers of an API-led estate."
      }
    }
  ],
};

export default sidebars;
