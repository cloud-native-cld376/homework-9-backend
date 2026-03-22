# Express Middleware Assignment - Energy API

## Setup

```bash
npm install
node app.js
```

## Credentials

- **Bearer Token**: `my_secret_token`
- **Dashboard Username**: `admin`
- **Dashboard Password**: `password123`

## Endpoints

| Method | Endpoint | Protection | Description |
|--------|----------|-----------|-------------|
| GET | `/api/oil-prices` | Bearer Token | Returns JSON oil price object |
| GET | `/dashboard` | Basic Auth | HTML page showing oil prices |
| GET | `/logout` | None | Clears Basic Auth session |

## Testing

**API endpoint:**
```bash
curl -H "Authorization: Bearer my_secret_token" http://localhost:3000/api/oil-prices
```

**Dashboard:** Open http://localhost:3000/dashboard in browser (enter admin / password123)

**Logout:** Visit http://localhost:3000/logout

## Middleware Stack (in order)

1. **IP Filtering** – Only allows `127.0.0.1` / `::1`, blocks others with 403
2. **CORS** – Restricts to `http://localhost:3000`
3. **Rate Limiting** – Max 10 requests per minute
4. **Auth** – Bearer token for `/api/oil-prices`, Basic Auth for `/dashboard`
