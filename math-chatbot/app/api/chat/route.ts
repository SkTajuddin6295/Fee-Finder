import { NextRequest, NextResponse } from "next/server";
import * as math from "mathjs";

interface MathResponse {
  response: string;
  steps?: string[];
}

function solveMathProblem(query: string): MathResponse {
  const lowerQuery = query.toLowerCase().trim();

  try {
    // Derivative detection
    if (lowerQuery.includes("derivative") || lowerQuery.includes("differentiate")) {
      const match = query.match(/(?:of|derivative of|differentiate)\s+([x\d\+\-\*\/\^\(\)\s]+)/i);
      if (match) {
        const expr = match[1].trim();
        const derivative = math.derivative(expr, "x").toString();
        return {
          response: `The derivative of $${expr}$ with respect to $x$ is: $$${derivative}$$`,
          steps: [
            `Original function: $f(x) = ${expr}$`,
            `Apply differentiation rules`,
            `Result: $f'(x) = ${derivative}$`,
          ],
        };
      }
    }

    // Integral detection
    if (lowerQuery.includes("integral") || lowerQuery.includes("integrate")) {
      return {
        response: "I can help with basic calculus concepts. For integrals, I can explain the process but cannot compute them symbolically. Would you like me to explain integration techniques?",
      };
    }

    // Equation solving (quadratic)
    if (lowerQuery.includes("solve") && (lowerQuery.includes("=") || lowerQuery.includes("equation"))) {
      const quadMatch = query.match(/x\^2\s*([+\-])\s*(\d+)x\s*([+\-])\s*(\d+)\s*=\s*0/i);
      if (quadMatch) {
        const [, sign1, b, sign2, c] = quadMatch;
        const bVal = (sign1 === "-" ? -1 : 1) * parseInt(b);
        const cVal = (sign2 === "-" ? -1 : 1) * parseInt(c);
        
        const discriminant = bVal * bVal - 4 * cVal;
        
        if (discriminant >= 0) {
          const x1 = (-bVal + Math.sqrt(discriminant)) / 2;
          const x2 = (-bVal - Math.sqrt(discriminant)) / 2;
          
          return {
            response: `The solutions to the equation are: $x_1 = ${x1.toFixed(2)}$ and $x_2 = ${x2.toFixed(2)}$`,
            steps: [
              `Equation: $x^2 ${sign1} ${b}x ${sign2} ${c} = 0$`,
              `Using quadratic formula: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$`,
              `Calculate discriminant: $\\Delta = ${bVal}^2 - 4(1)(${cVal}) = ${discriminant}$`,
              `$x_1 = \\frac{-${bVal} + \\sqrt{${discriminant}}}{2} = ${x1.toFixed(2)}$`,
              `$x_2 = \\frac{-${bVal} - \\sqrt{${discriminant}}}{2} = ${x2.toFixed(2)}$`,
            ],
          };
        }
      }
    }

    // Square root
    if (lowerQuery.includes("square root") || lowerQuery.includes("sqrt")) {
      const match = query.match(/(?:square root of|sqrt\(?)\s*(\d+)/i);
      if (match) {
        const num = parseInt(match[1]);
        const result = Math.sqrt(num);
        return {
          response: `The square root of $${num}$ is: $\\sqrt{${num}} = ${result}$`,
          steps: [
            `Calculate: $\\sqrt{${num}}$`,
            `Result: $${result}$`,
          ],
        };
      }
    }

    // Power/Exponent
    if (lowerQuery.includes("power") || query.includes("^")) {
      const match = query.match(/(\d+)\s*(?:\^|\*\*|to the power of|power)\s*(\d+)/i);
      if (match) {
        const base = parseInt(match[1]);
        const exp = parseInt(match[2]);
        const result = Math.pow(base, exp);
        return {
          response: `$${base}^{${exp}} = ${result}$`,
          steps: [
            `Calculate: $${base}^{${exp}}$`,
            `Multiply ${base} by itself ${exp} times`,
            `Result: $${result}$`,
          ],
        };
      }
    }

    // Factorial
    if (lowerQuery.includes("factorial")) {
      const match = query.match(/(\d+)\s*!|factorial of\s*(\d+)/i);
      if (match) {
        const num = parseInt(match[1] || match[2]);
        if (num <= 20) {
          const result = math.factorial(num);
          return {
            response: `$${num}! = ${result}$`,
            steps: [
              `Calculate: $${num}!$`,
              `$${num}! = ${num} \\times ${num - 1} \\times ... \\times 2 \\times 1$`,
              `Result: $${result}$`,
            ],
          };
        }
      }
    }

    // Percentage
    if (lowerQuery.includes("percent") || lowerQuery.includes("%")) {
      const match = query.match(/(\d+)\s*%\s*of\s*(\d+)|what is\s*(\d+)\s*percent of\s*(\d+)/i);
      if (match) {
        const percent = parseInt(match[1] || match[3]);
        const total = parseInt(match[2] || match[4]);
        const result = (percent / 100) * total;
        return {
          response: `${percent}% of ${total} is: $${result}$`,
          steps: [
            `Convert percentage to decimal: $${percent}\\% = ${percent / 100}$`,
            `Multiply: $${percent / 100} \\times ${total} = ${result}$`,
          ],
        };
      }
    }

    // Try to evaluate as a mathematical expression
    const cleanedQuery = query
      .replace(/what is|calculate|compute|evaluate|find/gi, "")
      .replace(/\?/g, "")
      .trim();

    if (cleanedQuery) {
      try {
        const result = math.evaluate(cleanedQuery);
        const resultStr = typeof result === "number" ? result.toString() : result;
        
        return {
          response: `The result is: $${resultStr}$`,
          steps: [
            `Expression: $${cleanedQuery}$`,
            `Evaluate: $${resultStr}$`,
          ],
        };
      } catch (evalError) {
        // If evaluation fails, provide a helpful message
        return {
          response: "I couldn't understand that mathematical expression. Please try rephrasing your question or use standard mathematical notation. For example: '25 * 4', 'sqrt(16)', '2^8', or 'solve x^2 + 5x + 6 = 0'.",
        };
      }
    }

    return {
      response: "I'm not sure how to solve that. Could you rephrase your question? I can help with arithmetic, algebra, derivatives, and more!",
    };
  } catch (error) {
    console.error("Error processing math problem:", error);
    return {
      response: "I encountered an error processing your question. Please try rephrasing it or use simpler mathematical notation.",
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Invalid message format" },
        { status: 400 }
      );
    }

    const result = solveMathProblem(message);

    return NextResponse.json(result);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
