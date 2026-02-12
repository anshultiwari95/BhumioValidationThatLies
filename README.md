# Validation That Lies

A simple form where **client rules change** and the **server may reject valid input**.

## Deliverables

- **Working form** – Run `npm install` then `npm run dev` to start the app
- **Explanation of validation flow** – See below

## Run

```bash
npm install
npm run dev
```

## Validation Flow

1. **Load rules** – On startup, the app fetches validation rules from the server. Click "Refresh rules" to cycle through different rule sets.
2. **Client validation** – Before submit, the form validates: email (required, min length, must end with suffix) and age (required, whole number, within min/max).
3. **Submit** – If client checks pass, data is sent to the server. The server has its own rules and may reject (~30% random) even when client validation passed.
4. **Error handling** – Client errors appear under each field (red text). Server errors appear in a red box below the form. User input is never cleared on error.
