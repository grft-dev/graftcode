# Example: .NET Receiver → Node.js Caller

**Problem:** A Node.js app needs `BillingService.CalculateMonthlyBill(unitPrice, units)` implemented in .NET.

**Receiver runtime:** .NET  
**Caller runtime:** Node.js / TypeScript  
**Verify direction:** .NET → JS in [known limitations](https://docs.graftcode.com/reference/known-limitations)

## Receiver

1. Plain public method on a class (no controller):

```csharp
public class BillingService
{
    public decimal CalculateMonthlyBill(decimal unitPrice, int units) => unitPrice * units;
}
```

2. Build DLL; while iterating:

```bash
gg --modules ./BillingService.dll --graftOnly
```

3. When the Node app must call remotely: host `gg` (Docker or local), poll `http://localhost:<port>/npm` for the install line.

## Caller

1. Run the **exact** `npm install --registry https://grft.dev/<GUID>__free @graft/...` from `/npm`.
2. Configure once:

```ts
import { GraftConfig, BillingService } from "<package-from-vision>";

GraftConfig.host = "wss://<host>/ws";
GraftConfig.stateless = true;
```

3. Call:

```ts
const total = await BillingService.CalculateMonthlyBill(10, 5);
```

## Verification

- Contract names from `GET /libraries` (grep `CalculateMonthlyBill`).
- Smoke script in the Node repo—not a separate probe project.

## Expected result

Same numeric result as local .NET method; no hand-written REST client or OpenAPI for this internal call.