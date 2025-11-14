const express = require('express');
const cors = require('cors');
const { create, all } = require('mathjs');
const path = require('path');

const app = express();
const math = create(all);
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// AI Math Chatbot Logic
class MathChatbot {
  constructor() {
    this.conversationHistory = [];
  }

  analyzeQuestion(question) {
    const lowerQuestion = question.toLowerCase();

    // Detect question type
    if (lowerQuestion.includes('solve') || lowerQuestion.includes('calculate') || lowerQuestion.includes('what is')) {
      return 'calculation';
    } else if (lowerQuestion.includes('how to') || lowerQuestion.includes('explain') || lowerQuestion.includes('what')) {
      return 'explanation';
    } else if (lowerQuestion.includes('formula') || lowerQuestion.includes('equation')) {
      return 'formula';
    }
    return 'general';
  }

  extractMathExpression(text) {
    // Extract mathematical expressions from text
    // Try to find function calls with parentheses first
    const functionPattern = /(sqrt|sin|cos|tan|log|ln|exp|abs|ceil|floor|round)\s*\([^)]+\)/gi;
    const functionMatch = text.match(functionPattern);
    if (functionMatch) {
      return functionMatch[0].trim();
    }

    // Try to find power expressions (e.g., 2^8)
    const powerPattern = /\d+\s*\^\s*\d+/g;
    const powerMatch = text.match(powerPattern);
    if (powerMatch) {
      return powerMatch[0].trim();
    }

    // Try to find basic arithmetic expressions
    const arithmeticPattern = /[\d+\-*/^().\s]+/g;
    const arithmeticMatch = text.match(arithmeticPattern);
    if (arithmeticMatch && arithmeticMatch[0].trim().length > 0) {
      // Make sure it contains at least one operator
      const expr = arithmeticMatch[0].trim();
      if (/[+\-*/^]/.test(expr)) {
        return expr;
      }
    }

    return null;
  }

  solveExpression(expression) {
    try {
      const result = math.evaluate(expression);
      return { success: true, result, expression };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getExplanation(topic) {
    const explanations = {
      'quadratic': 'A quadratic equation is in the form ax² + bx + c = 0. To solve it, you can use the quadratic formula: x = (-b ± √(b²-4ac)) / 2a',
      'pythagorean': 'The Pythagorean theorem states that in a right triangle, a² + b² = c², where c is the hypotenuse.',
      'derivative': 'A derivative represents the rate of change of a function. For f(x) = xⁿ, the derivative is f\'(x) = n·xⁿ⁻¹',
      'integral': 'Integration is the reverse of differentiation. The integral of xⁿ is (xⁿ⁺¹)/(n+1) + C, where C is the constant of integration.',
      'logarithm': 'A logarithm is the inverse of exponentiation. log_b(x) = y means b^y = x. Common properties: log(ab) = log(a) + log(b)',
      'trigonometry': 'Trigonometry deals with angles and triangles. Basic functions are sin, cos, and tan. Key identity: sin²(x) + cos²(x) = 1',
      'percentage': 'To find a percentage: (part/whole) × 100. To find a percentage of a number: (percentage/100) × number',
      'fraction': 'Fractions represent parts of a whole. To add fractions: find common denominator, then add numerators.',
      'exponent': 'Exponents represent repeated multiplication. Rules: x^a · x^b = x^(a+b), (x^a)^b = x^(ab), x^0 = 1',
      'area': 'Common area formulas: Rectangle = l×w, Triangle = (1/2)×b×h, Circle = πr²',
    };

    const lowerTopic = topic.toLowerCase();
    for (let [key, explanation] of Object.entries(explanations)) {
      if (lowerTopic.includes(key)) {
        return explanation;
      }
    }
    return null;
  }

  generateResponse(question) {
    const questionType = this.analyzeQuestion(question);
    let response = '';

    // Try to extract and solve mathematical expressions
    const expression = this.extractMathExpression(question);

    if (expression) {
      const result = this.solveExpression(expression);
      if (result.success) {
        response = `I calculated the expression "${result.expression}".\n\nThe answer is: ${result.result}`;

        // Add additional context if it's a complex number
        if (typeof result.result === 'object') {
          response += '\n\nNote: This appears to be a complex number or special mathematical object.';
        }
      } else {
        response = `I tried to solve the expression, but encountered an error: ${result.error}\n\nPlease check if the expression is valid. You can use operators like +, -, *, /, ^, and functions like sqrt(), sin(), cos(), log().`;
      }
    }

    // Try to provide explanation
    const explanation = this.getExplanation(question);
    if (explanation && !response) {
      response = explanation;
    }

    // Provide helpful suggestions
    if (!response) {
      if (questionType === 'calculation') {
        response = 'I can help you solve mathematical problems! Try asking me things like:\n\n';
        response += '• "Calculate 25 * 4 + 10"\n';
        response += '• "What is sqrt(144)?"\n';
        response += '• "Solve 2^8"\n';
        response += '• "What is sin(30)?"\n\n';
        response += 'You can also ask me to explain mathematical concepts!';
      } else if (questionType === 'explanation') {
        response = 'I can explain various mathematical concepts including:\n\n';
        response += '• Quadratic equations\n';
        response += '• Pythagorean theorem\n';
        response += '• Derivatives and integrals\n';
        response += '• Logarithms\n';
        response += '• Trigonometry\n';
        response += '• Percentages and fractions\n';
        response += '• Exponents\n';
        response += '• Area formulas\n\n';
        response += 'What would you like to learn about?';
      } else {
        response = 'Hello! I\'m your AI Math Assistant. I can help you with:\n\n';
        response += '✓ Solving calculations and equations\n';
        response += '✓ Explaining mathematical concepts\n';
        response += '✓ Providing formulas and methods\n\n';
        response += 'Try asking me a math question!';
      }
    }

    return response;
  }
}

const chatbot = new MathChatbot();

// API Endpoints
app.post('/api/chat', (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const response = chatbot.generateResponse(message);
    res.json({
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Error processing your question' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Math Chatbot API is running' });
});

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🤖 AI Math Chatbot server is running on http://localhost:${PORT}`);
});
