# AirScope client

Follow the [API and model setup](../README.md) first. From this directory run `npm ci`, then `npm run dev`. The default API origin is `http://localhost:8000`. To change it, copy [.env.example](.env.example) to `.env.local`, edit the origin and restart Vite.

The [API client](src/services/api.js) handles requests. [PredictionForm](src/components/PredictionForm.jsx) accepts observations, and [PredictionResult](src/components/PredictionResult.jsx) displays the estimate with a descriptive error band.

Use `npm run build` to produce a bundle in dist.
