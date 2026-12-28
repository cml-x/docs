---
title: AI Gateway Metrics and Access Log
sidebar_position: 11
---

What an [AI gateway](/agent-router/gateways) measures of the requests it serves, and the fields of
its access log. The **Dashboard** tab of a gateway charts the main ones, and
[RMIA Observe](/monitoring/metrics) queries them all. The charts of the tab are filtered by **Requests**,
**Models** or **Tools**, and fill a minute or two after the first call.

{/* screenshot: ai-gateway-dashboard */}

## Token and Request Metrics

| Metric | What it measures |
|---|---|
| `gen_ai_client_token_usage_sum` | Tokens consumed. The label `gen_ai_token_type` separates `input`, what was sent to the model, from `output`, what it wrote |
| `gen_ai_client_token_usage_count` | Requests whose tokens were counted |
| `gen_ai_server_request_duration_sum`, `_count` | Time to answer the requests, in seconds, and their number |
| `mcp_method_count` | Calls of agents to tool servers, with their method and their result |
| `mcp_request_duration_sum`, `_count` | Time to answer the calls to tool servers, and their number |

The three measures of size and time also have a `_bucket` series, for percentiles. All of them are
cumulative counters sent about once a minute, so read them with `rate()` or `increase()`.

## Labels

| Label | What it holds |
|---|---|
| `service_name` | The name of the gateway |
| `service_namespace`, `deployment_environment` | The environment |
| `gen_ai_original_model` | The name of the model the application asked for |
| `gen_ai_backend` | The provider that answered, as `<namespace>/<provider>` |
| `gen_ai_token_type` | `input` or `output` |
| `mcp_backend` | The tool server |
| `mcp_method_name` | The MCP method called |
| `status` | `success` or `error`, for the calls to tool servers |

Tokens per model and per type over a day:

```promql
sum by (gen_ai_original_model, gen_ai_token_type) (
  increase(gen_ai_client_token_usage_sum{service_name="ai-gateway-4f7k2q"}[1d])
)
```

The gateway counts tokens and does not know prices. Multiply by the rates of the provider, which
differ between input and output, to estimate a cost.

## Fields of the Access Log

In the [logs](/monitoring/tasks/search-logs), the stream has the alias of the environment, in
lowercase, and `service_name` holds the name of the gateway. Beside the usual fields, such as
`response_code`, each request to a model leaves:

| Field | What it holds |
|---|---|
| `gen_ai_request_model` | The model asked for |
| `gen_ai_response_model` | The model the provider says it used |
| `gen_ai_backend` | The provider that answered, or `-` when the call failed |
| `gen_ai_usage_input_tokens`, `gen_ai_usage_output_tokens`, `gen_ai_usage_total_tokens` | The tokens of the request |

## Prompts and Answers

The prompts and the answers are masked in the traces, and the access log has no field for them. To record what
users ask, the application has to do it, with the agreement and the retention that such data requires.

## See also

- [Metrics Reference](/monitoring/metrics)
- [Create an Alert Rule](/monitoring/tasks/create-an-alert), for example on the tokens consumed in an hour
