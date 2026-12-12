# TripMind

TripMind is a web-based travel planner that turns a natural-language request into a practical travel brief. It researches flight routes and accommodation options, then uses a LangGraph workflow to assemble a budget-aware, day-by-day itinerary.

The project is built for travellers who want an informed starting point without juggling separate search tabs. Ask for a trip in plain English - including dates, origin, pace, budget, and interests - and TripMind coordinates the research for you.

## What it does

- Accepts conversational trip requests through a responsive FastAPI web interface
- Looks up flight information through Aviationstack
- Finds hotel and destination research with Tavily
- Uses an OpenAI model to create an itinerary and final travel brief
- Keeps each planning session in PostgreSQL with LangGraph's checkpointing
- Returns flight research, stay research, a suggested itinerary, and final recommendations in one view

## How it works

```mermaid
flowchart LR
    A[Traveller request] --> B[FastAPI]
    B --> C[Flight agent]
    C --> D[Hotel agent]
    D --> E[Itinerary agent]
    E --> F[Final response agent]
    F --> G[Travel brief]
    C --> H[Aviationstack]
    D --> I[Tavily]
    E --> J[OpenAI]
    F --> J
    F --> K[(PostgreSQL checkpoints)]
```

The workflow runs sequentially so the itinerary has access to the gathered flight and hotel context before the final response is written.

## Requirements

- Python 3.14
- PostgreSQL database (local or hosted)
- OpenAI API key
- Tavily API key
- Aviationstack API key

## Quick start

1. Clone the repository and open the project folder.

2. Create and activate a virtual environment.

   ```bash
   python -m venv .venv
   # Windows PowerShell
   .venv\Scripts\Activate.ps1
   # macOS/Linux
   source .venv/bin/activate
   ```

3. Install the dependencies.

   ```bash
   pip install -r requirements.txt
   ```

4. Create your local environment file.

   ```bash
   copy .env.example .env
   # macOS/Linux: cp .env.example .env
   ```

5. Add your API keys and database URL to `.env`.

6. Start the application.

   ```bash
   uvicorn app:app --reload
   ```

7. Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | Yes | Generates the itinerary and final travel brief. |
| `DATABASE_URL` | Yes | PostgreSQL connection string used for LangGraph checkpoints. |
| `TAVILY_API_KEY` | Yes | Searches for hotel and destination information. |
| `AVIATIONSTACK_API_KEY` | Yes | Fetches flight information. |
| `DEFAULT_ORIGIN_DATA` | No | Fallback origin airport IATA code. Defaults to `DEL`. |
| `LANGSMITH_TRACING` | No | Enables LangSmith tracing when set to `true`. |
| `LANGSMITH_API_KEY` | No | API key for LangSmith tracing. |
| `LANGSMITH_PROJECT` | No | Project name shown in LangSmith. |

Never commit your `.env` file. The included `.env.example` contains safe placeholders only.

## Docker

Build the image from the project root:

```bash
docker build -t tripmind .
```

Run it with your environment file:

```bash
docker run --env-file .env -p 8000:8000 tripmind
```

Then visit [http://localhost:8000](http://localhost:8000). The container exposes a health endpoint at `GET /health`.

## Example request

```text
Plan a relaxed 6-day trip to Kyoto in April from Delhi for two people.
We prefer a mid-range budget, great food, gardens, and a day trip to Nara.
```

## Project structure

```text
├── app.py                 # FastAPI routes and web server
├── backend.py             # LangGraph workflow and checkpoint setup
├── tools/
│   ├── flight_tool.py     # Aviationstack flight search and airport matching
│   └── tavily_tool.py     # Tavily hotel and destination research
├── templates/index.html   # Frontend markup
├── static/                # Styles and browser-side interactions
├── Dockerfile             # Container image definition
└── requirements.txt       # Python dependencies
```

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Travel planner interface. |
| `POST` | `/api/travel` | Runs the planning workflow. |
| `GET` | `/health` | Service health status. |

### Plan a trip programmatically

```bash
curl -X POST http://127.0.0.1:8000/api/travel \
  -H "Content-Type: application/json" \
  -d '{"message":"A four-day food-focused trip to Bangkok from Delhi in November"}'
```

The response includes a `thread_id`. Pass it back as `thread_id` in a later request to retain that planning conversation.

## Notes

- Flight availability is provided by the connected flight data source. Price data may not be available for every route.
- TripMind provides planning research, not a booking service. Confirm availability, visa requirements, cancellation policies, and final prices with the relevant provider before booking.
- The application initializes LangGraph's PostgreSQL checkpoint tables on startup. Ensure the configured database user can create and use the required tables.

## License

This project is available under the [MIT License](LICENSE).

