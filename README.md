# AI Math Chatbot

An intelligent AI-powered chatbot designed to help solve mathematical problems and explain mathematical concepts.

## Features

- **Mathematical Calculations**: Solve arithmetic expressions, equations, and complex calculations
- **Function Support**: Handle mathematical functions like sqrt(), sin(), cos(), tan(), log(), etc.
- **Concept Explanations**: Get clear explanations of mathematical concepts
- **Interactive UI**: Beautiful, user-friendly chat interface
- **Real-time Processing**: Instant responses to mathematical queries

## Supported Operations

### Calculations
- Basic arithmetic: `25 * 4 + 10`, `100 / 5`
- Exponents: `2^8`, `3^3`
- Square roots: `sqrt(144)`, `sqrt(25)`
- Trigonometry: `sin(30)`, `cos(45)`, `tan(60)`
- Logarithms: `log(100)`, `ln(2.718)`
- Complex expressions: `(25 + 15) * 2 / 4`

### Explanations
Ask the chatbot to explain concepts like:
- Quadratic equations
- Pythagorean theorem
- Derivatives and integrals
- Logarithms
- Trigonometry
- Percentages and fractions
- Exponents
- Area formulas

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Usage

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Start asking math questions!

## Example Questions

- "Calculate 25 * 4 + 10"
- "What is sqrt(144)?"
- "Solve 2^8"
- "What is sin(30)?"
- "Explain the Pythagorean theorem"
- "How to calculate percentage?"

## Technology Stack

- **Backend**: Node.js, Express
- **Math Engine**: math.js
- **Frontend**: HTML5, CSS3, JavaScript
- **Styling**: Custom CSS with gradient design

## API Endpoints

### POST /api/chat
Send a math question and receive an AI-generated response.

**Request:**
```json
{
  "message": "Calculate 25 * 4 + 10"
}
```

**Response:**
```json
{
  "response": "I calculated the expression \"25 * 4 + 10\".\n\nThe answer is: 110",
  "timestamp": "2025-11-14T12:31:32.962Z"
}
```

### GET /api/health
Check if the server is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Math Chatbot API is running"
}
```

## Project Structure

```
.
├── server.js           # Express server and chatbot logic
├── package.json        # Project dependencies
├── public/
│   ├── index.html     # Main HTML file
│   ├── styles.css     # Styling
│   └── script.js      # Frontend JavaScript
└── README.md          # Documentation
```

## License

ISC