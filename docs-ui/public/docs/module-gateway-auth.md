# Gateway Authentication Module

The `GatewayAuth` module is responsible for intercepting all incoming HTTP/gRPC requests at the edge. 

It validates the tokens, ensures that rate limiting is respected, and extracts structured roles for downstream `CoreLogic` layers to process autonomously.

## Key Features
- **Stateless JWT Validation**: Validates signatures symmetrically or asymmetrically without database roundtrips.
- **RBAC Enforcement**: Quickly filters out bad roles before they reach heavy computing layers.
- **Circuit Breaking**: If authentication microservices are slow, it limits throughput to protect the primary cluster.

### Code Example

```javascript
import { validateToken } from '@open-claw/gateway-auth';

export async function middleware(req, res, next) {
    const token = req.headers.authorization;
    
    try {
        const payload = await validateToken(token, process.env.JWT_SECRET);
        req.user = payload;
        next();
    } catch (e) {
        res.status(401).json({ error: "Invalid Authentication" });
    }
}
```

> "Security is not a product, but a process." - Bruce Schneier
