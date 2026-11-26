# Postman setup

Import the collection and the environment template. Set the `baseUrl` variable to the URL where the backend is running and set `seedPassword` to the password used by the local seed command.

- Local demo: `http://localhost:3000/api/v1`
- Deployed demo: `https://your-deployed-api.example.com/api/v1`

The real environment export is intentionally ignored by Git because it may contain passwords or tokens. Commit only `finance-backend.postman_environment.example.json`.
