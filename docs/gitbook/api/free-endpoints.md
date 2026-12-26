# Free endpoints

| Endpoint | Returns |
| --- | --- |
| `GET /` | The landing page |
| `GET /verify/<hash>` | A page that says if the payment is valid, with the receipt under it to save as a PDF |
| `GET /health` | `{"ok": true, "network": "stellar:pubnet"}` |
| `GET /openapi.json` | OpenAPI 3.1, with an advisory `x-payment-info` offer |
| `GET /llms.txt` | A short plain-text description for language models |

The discovery documents are hints for planning. The `402` challenge is the source of truth for price and terms.

CORS is open and the `PAYMENT-REQUIRED` and `PAYMENT-RESPONSE` headers are exposed, so a browser client on another origin can read them.
