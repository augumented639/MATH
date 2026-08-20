import { MathCategory } from '../types';

export interface SubTopicInfo {
  id: string;
  name: string;
  category: MathCategory;
  description: string;
  formulaSheet: { label: string; latex: string; explanation: string }[];
  keyConcepts: string[];
  exampleProblem: {
    question: string;
    stepExplanation: string;
    finalAnswer: string;
  };
}

export const MATH_CATEGORIES: {
  category: MathCategory;
  icon: string;
  description: string;
  color: string;
  subtopics: SubTopicInfo[];
}[] = [
  {
    category: 'Basic Mathematics',
    icon: 'Calculator',
    description: 'Foundational arithmetic, fractions, decimals, percentages, and proportions.',
    color: 'from-blue-500 to-cyan-500',
    subtopics: [
      {
        id: 'fractions',
        name: 'Fractions & Mixed Numbers',
        category: 'Basic Mathematics',
        description: 'Adding, subtracting, multiplying, and dividing proper, improper, and mixed fractions.',
        formulaSheet: [
          { label: 'Fraction Addition (Common Denominator)', latex: '\\frac{a}{c} + \\frac{b}{c} = \\frac{a+b}{c}', explanation: 'Combine numerators over common denominator' },
          { label: 'Fraction Multiplication', latex: '\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\cdot c}{b \\cdot d}', explanation: 'Multiply tops and bottoms directly' },
          { label: 'Fraction Division', latex: '\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c} = \\frac{ad}{bc}', explanation: 'Multiply by reciprocal' }
        ],
        keyConcepts: ['Least Common Multiple (LCM)', 'Simplifying to Lowest Terms', 'Reciprocals', 'Improper to Mixed'],
        exampleProblem: {
          question: 'Calculate \\frac{2}{3} + \\frac{1}{4}',
          stepExplanation: 'Find common denominator 12. \\frac{2 \\times 4}{12} + \\frac{1 \\times 3}{12} = \\frac{8}{12} + \\frac{3}{12} = \\frac{11}{12}.',
          finalAnswer: '\\frac{11}{12}'
        }
      },
      {
        id: 'percentages',
        name: 'Percentages & Ratios',
        category: 'Basic Mathematics',
        description: 'Percent increase/decrease, profit/loss, and ratio proportion relationships.',
        formulaSheet: [
          { label: 'Percentage', latex: 'P = \\frac{\\text{Part}}{\\text{Whole}} \\times 100\\%', explanation: 'Base percentage conversion' },
          { label: 'Percent Change', latex: '\\% \\text{ Change} = \\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100\\%', explanation: 'Relative increase or decrease' },
          { label: 'Direct Proportion', latex: '\\frac{a}{b} = \\frac{c}{d} \\implies a \\cdot d = b \\cdot c', explanation: 'Cross-multiplication rule' }
        ],
        keyConcepts: ['Decimal to Percent conversion', 'Markup & Discount', 'Cross multiplication', 'Unit rates'],
        exampleProblem: {
          question: 'A jacket originally priced at $80 is on sale for 25% off. What is the final price?',
          stepExplanation: 'Discount = 0.25 * 80 = $20. Final price = 80 - 20 = $60.',
          finalAnswer: '$60'
        }
      },
      {
        id: 'decimals-division',
        name: 'Decimals & Long Division',
        category: 'Basic Mathematics',
        description: 'Multi-digit arithmetic, decimal shifts, and rounding rules.',
        formulaSheet: [
          { label: 'Decimal Place Value', latex: '0.abc = \\frac{a}{10} + \\frac{b}{100} + \\frac{c}{1000}', explanation: 'Base 10 fractional expansion' }
        ],
        keyConcepts: ['Aligning decimal points', 'Trailing zeros', 'Scientific notation basics'],
        exampleProblem: {
          question: 'Evaluate 14.75 \\div 0.5',
          stepExplanation: 'Shift decimal right by 1 in both: 147.5 / 5 = 29.5.',
          finalAnswer: '29.5'
        }
      }
    ]
  },
  {
    category: 'Algebra',
    icon: 'Variable',
    description: 'Variables, linear equations, polynomials, quadratic formulas, and systems.',
    color: 'from-indigo-500 to-purple-500',
    subtopics: [
      {
        id: 'linear-equations',
        name: 'Linear Equations & Systems',
        category: 'Algebra',
        description: 'Single-variable and multi-variable equations, slope-intercept form, and elimination.',
        formulaSheet: [
          { label: 'Slope-Intercept Form', latex: 'y = mx + b', explanation: 'm is slope, b is y-intercept' },
          { label: 'Slope Formula', latex: 'm = \\frac{y_2 - y_1}{x_2 - x_1}', explanation: 'Rise over run between two points' },
          { label: 'Point-Slope Form', latex: 'y - y_1 = m(x - x_1)', explanation: 'Line passing through (x1, y1) with slope m' }
        ],
        keyConcepts: ['Balancing equations', 'Inverse operations', 'Substitution & Elimination', 'Graphing lines'],
        exampleProblem: {
          question: 'Solve for x: 3x - 7 = 14',
          stepExplanation: 'Step 1: Add 7 to both sides -> 3x = 21. Step 2: Divide both sides by 3 -> x = 7.',
          finalAnswer: 'x = 7'
        }
      },
      {
        id: 'quadratic-equations',
        name: 'Quadratic Equations & Factoring',
        category: 'Algebra',
        description: 'Parabolas, factoring trinomials, completing the square, and the quadratic formula.',
        formulaSheet: [
          { label: 'Quadratic Formula', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', explanation: 'Roots of ax^2 + bx + c = 0' },
          { label: 'Discriminant', latex: '\\Delta = b^2 - 4ac', explanation: 'Determines number of real solutions' },
          { label: 'Vertex of Parabola', latex: 'x = -\\frac{b}{2a}', explanation: 'Axis of symmetry' }
        ],
        keyConcepts: ['Factoring binomials', 'Difference of squares', 'Vertex form', 'Completing the square'],
        exampleProblem: {
          question: 'Solve x^2 - 5x + 6 = 0',
          stepExplanation: 'Factor into (x - 2)(x - 3) = 0. Roots are x = 2 or x = 3.',
          finalAnswer: 'x = 2, \\, x = 3'
        }
      },
      {
        id: 'polynomials-inequalities',
        name: 'Polynomials & Inequalities',
        category: 'Algebra',
        description: 'Exponents, polynomial long division, and solving compound inequalities.',
        formulaSheet: [
          { label: 'Exponent Product Rule', latex: 'x^a \\cdot x^b = x^{a+b}', explanation: 'Add powers with same base' },
          { label: 'Power of a Power', latex: '(x^a)^b = x^{a \\cdot b}', explanation: 'Multiply powers' }
        ],
        keyConcepts: ['Synthetic division', 'Sign charts', 'Interval notation'],
        exampleProblem: {
          question: 'Solve 2x + 3 < 11',
          stepExplanation: '2x < 8 -> x < 4. Interval: (-\\\\infty, 4).',
          finalAnswer: 'x < 4'
        }
      }
    ]
  },
  {
    category: 'Geometry',
    icon: 'Shapes',
    description: 'Angles, triangles, circles, polygons, coordinate geometry, and 3D solids.',
    color: 'from-emerald-500 to-teal-500',
    subtopics: [
      {
        id: 'triangles-pythagoras',
        name: 'Triangles & Pythagorean Theorem',
        category: 'Geometry',
        description: 'Congruence, similarity, special right triangles, and Pythagoras.',
        formulaSheet: [
          { label: 'Pythagorean Theorem', latex: 'a^2 + b^2 = c^2', explanation: 'Right triangle legs a, b and hypotenuse c' },
          { label: 'Area of Triangle', latex: 'A = \\frac{1}{2} b h', explanation: 'Half base times height' },
          { label: 'Triangle Angle Sum', latex: '\\alpha + \\beta + \\gamma = 180^\\circ', explanation: 'Interior angles sum' }
        ],
        keyConcepts: ['Hypotenuse', '3-4-5 & 5-12-13 Triples', 'Similar triangle ratios', 'Altitude and Medians'],
        exampleProblem: {
          question: 'A right triangle has legs of 6 cm and 8 cm. Find the hypotenuse.',
          stepExplanation: 'c^2 = 6^2 + 8^2 = 36 + 64 = 100. c = \\sqrt{100} = 10 cm.',
          finalAnswer: '10\\text{ cm}'
        }
      },
      {
        id: 'circles-area-volume',
        name: 'Circles, Perimeter & 3D Volume',
        category: 'Geometry',
        description: 'Circumference, arc length, sector area, prism, cylinder, and sphere volume.',
        formulaSheet: [
          { label: 'Circle Area', latex: 'A = \\pi r^2', explanation: 'Area given radius r' },
          { label: 'Circumference', latex: 'C = 2\\pi r', explanation: 'Perimeter of circle' },
          { label: 'Cylinder Volume', latex: 'V = \\pi r^2 h', explanation: 'Base area times height' },
          { label: 'Sphere Volume', latex: 'V = \\frac{4}{3}\\pi r^3', explanation: 'Volume of 3D sphere' }
        ],
        keyConcepts: ['Radius vs Diameter', 'Sector fractions', 'Surface area vs Volume'],
        exampleProblem: {
          question: 'Find the area of a circle with diameter 14 cm (use \\pi \\approx \\frac{22}{7}).',
          stepExplanation: 'Radius r = 7 cm. Area = \\pi r^2 = \\frac{22}{7} \\times 49 = 154 cm^2.',
          finalAnswer: '154\\text{ cm}^2'
        }
      }
    ]
  },
  {
    category: 'Trigonometry',
    icon: 'Compass',
    description: 'Sine, Cosine, Tangent, Unit Circle, identities, and trigonometric equations.',
    color: 'from-amber-500 to-orange-500',
    subtopics: [
      {
        id: 'trig-ratios-unit-circle',
        name: 'Trig Ratios & The Unit Circle',
        category: 'Trigonometry',
        description: 'SOH-CAH-TOA, radian measures, reference angles, and exact values at special angles.',
        formulaSheet: [
          { label: 'SOH CAH TOA', latex: '\\sin\\theta = \\frac{O}{H}, \\quad \\cos\\theta = \\frac{A}{H}, \\quad \\tan\\theta = \\frac{O}{A}', explanation: 'Right triangle trigonometric definitions' },
          { label: 'Pythagorean Identity', latex: '\\sin^2\\theta + \\cos^2\\theta = 1', explanation: 'Fundamental trig identity' },
          { label: 'Degrees to Radians', latex: '\\text{rad} = \\text{deg} \\times \\frac{\\pi}{180^\\circ}', explanation: 'Angle measure conversion' }
        ],
        keyConcepts: ['Quadrant signs (ASTC)', 'Unit Circle (0, 30, 45, 60, 90 deg)', 'Cosecant, Secant, Cotangent'],
        exampleProblem: {
          question: 'If \\sin\\theta = \\frac{3}{5} in quadrant I, find \\cos\\theta.',
          stepExplanation: '\\cos\\theta = \\sqrt{1 - \\sin^2\\theta} = \\sqrt{1 - 9/25} = \\sqrt{16/25} = \\frac{4}{5}.',
          finalAnswer: '\\frac{4}{5}'
        }
      },
      {
        id: 'trig-identities-laws',
        name: 'Trig Identities & Law of Sines/Cosines',
        category: 'Trigonometry',
        description: 'Double angle formulas, sum/difference formulas, and non-right triangle solving.',
        formulaSheet: [
          { label: 'Law of Sines', latex: '\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}', explanation: 'Used for AAS, ASA, SSA triangles' },
          { label: 'Law of Cosines', latex: 'c^2 = a^2 + b^2 - 2ab\\cos C', explanation: 'Generalization of Pythagorean theorem' },
          { label: 'Double Angle Sine', latex: '\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta', explanation: 'Product to double angle' }
        ],
        keyConcepts: ['Non-right triangles', 'Ambiguous case (SSA)', 'Trig proofs'],
        exampleProblem: {
          question: 'In \\triangle ABC, a = 5, b = 7, and \\angle C = 60^\\circ. Find c.',
          stepExplanation: 'c^2 = 25 + 49 - 2(5)(7)\\cos(60^\\circ) = 74 - 70(0.5) = 74 - 35 = 39. c = \\sqrt{39}.',
          finalAnswer: '\\sqrt{39}'
        }
      }
    ]
  },
  {
    category: 'Calculus',
    icon: 'Activity',
    description: 'Limits, continuity, differentiation rules, integration, and optimization.',
    color: 'from-rose-500 to-red-500',
    subtopics: [
      {
        id: 'limits-derivatives',
        name: 'Limits & Derivatives',
        category: 'Calculus',
        description: 'Limit evaluation, difference quotients, power rule, product, quotient, and chain rules.',
        formulaSheet: [
          { label: 'Definition of Derivative', latex: 'f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}', explanation: 'Instantaneous rate of change' },
          { label: 'Power Rule', latex: '\\frac{d}{dx}[x^n] = n x^{n-1}', explanation: 'Derivative of polynomial terms' },
          { label: 'Chain Rule', latex: '\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)', explanation: 'Derivative of composite functions' },
          { label: 'Product Rule', latex: '(uv)\' = u\'v + uv\'', explanation: 'Derivative of product of functions' }
        ],
        keyConcepts: ['L\'Hopital\'s Rule', 'Tangent line equations', 'Critical points & extrema', 'Inflection points'],
        exampleProblem: {
          question: 'Find the derivative of f(x) = 3x^4 - 5x^2 + 7x - 2',
          stepExplanation: 'Apply power rule term by term: f\'(x) = 3(4x^3) - 5(2x) + 7 = 12x^3 - 10x + 7.',
          finalAnswer: '12x^3 - 10x + 7'
        }
      },
      {
        id: 'integrals-ftc',
        name: 'Integrals & Fundamental Theorem',
        category: 'Calculus',
        description: 'Antiderivatives, Riemann sums, definite integrals, U-substitution, and area under curves.',
        formulaSheet: [
          { label: 'Fundamental Theorem (Part 1)', latex: '\\int_a^b f(x) dx = F(b) - F(a)', explanation: 'F is antiderivative of f' },
          { label: 'Power Rule for Integration', latex: '\\int x^n dx = \\frac{x^{n+1}}{n+1} + C, \\quad n \\neq -1', explanation: 'Reverse power rule' },
          { label: 'U-Substitution', latex: '\\int f(g(x))g\'(x)dx = \\int f(u)du', explanation: 'Integral chain rule substitution' }
        ],
        keyConcepts: ['Constant of integration +C', 'Definite vs Indefinite', 'Area between curves', 'Accumulation functions'],
        exampleProblem: {
          question: 'Evaluate \\int_0^3 (2x + 1) dx',
          stepExplanation: 'Antiderivative F(x) = x^2 + x. F(3) - F(0) = (9 + 3) - (0) = 12.',
          finalAnswer: '12'
        }
      }
    ]
  },
  {
    category: 'Statistics & Probability',
    icon: 'BarChart3',
    description: 'Central tendency, standard deviation, normal distributions, permutations, and probability.',
    color: 'from-violet-500 to-indigo-600',
    subtopics: [
      {
        id: 'descriptive-stats',
        name: 'Descriptive Statistics & Normal Curve',
        category: 'Statistics & Probability',
        description: 'Mean, median, mode, variance, standard deviation, and standard normal z-scores.',
        formulaSheet: [
          { label: 'Sample Mean', latex: '\\bar{x} = \\frac{\\sum x_i}{n}', explanation: 'Average of data points' },
          { label: 'Standard Deviation', latex: '\\sigma = \\sqrt{\\frac{\\sum (x_i - \\mu)^2}{N}}', explanation: 'Spread of data around mean' },
          { label: 'Z-Score', latex: 'z = \\frac{x - \\mu}{\\sigma}', explanation: 'Number of standard deviations from mean' }
        ],
        keyConcepts: ['68-95-99.7 Empirical Rule', 'Interquartile Range (IQR)', 'Box plots & Outliers'],
        exampleProblem: {
          question: 'Find the median of the dataset: 3, 7, 8, 12, 14, 19, 21',
          stepExplanation: 'The numbers are ordered. There are 7 numbers, middle is the 4th element: 12.',
          finalAnswer: '12'
        }
      },
      {
        id: 'probability-combinatorics',
        name: 'Probability & Combinatorics',
        category: 'Statistics & Probability',
        description: 'Independent events, conditional probability, permutations, combinations, and expected value.',
        formulaSheet: [
          { label: 'Combinations (nCr)', latex: '\\binom{n}{r} = \\frac{n!}{r!(n-r)!}', explanation: 'Order does not matter' },
          { label: 'Permutations (nPr)', latex: 'P(n, r) = \\frac{n!}{(n-r)!}', explanation: 'Order matters' },
          { label: 'Conditional Probability', latex: 'P(A|B) = \\frac{P(A \\cap B)}{P(B)}', explanation: 'Probability of A given B occurred' }
        ],
        keyConcepts: ['Factorials', 'Independent vs Dependent', 'Bayes Theorem basics', 'Binomial probability'],
        exampleProblem: {
          question: 'How many ways can 3 students be chosen from a group of 8?',
          stepExplanation: '\\binom{8}{3} = \\frac{8 \\times 7 \\times 6}{3 \\times 2 \\times 1} = 56.',
          finalAnswer: '56'
        }
      }
    ]
  }
];

export const INITIAL_ACHIEVEMENTS = [
  { id: 'first_problem', title: 'First Equation', description: 'Solved your very first math problem', icon: 'Sparkles', category: 'solved' },
  { id: 'ten_problems', title: 'Problem Solver', description: 'Solved 10 mathematics problems', icon: 'Trophy', category: 'solved' },
  { id: 'streak_3', title: 'Consistency', description: 'Maintained a 3-day learning streak', icon: 'Flame', category: 'streak' },
  { id: 'streak_7', title: 'Math Devotee', description: 'Maintained a 7-day learning streak', icon: 'Zap', category: 'streak' },
  { id: 'first_quiz', title: 'Quiz Rookie', description: 'Completed your first AI-generated math quiz', icon: 'GraduationCap', category: 'quiz' },
  { id: 'quiz_ace', title: 'Perfect Score', description: 'Achieved 100% on any math quiz', icon: 'Award', category: 'quiz' },
  { id: 'algebra_master', title: 'Algebra Master', description: 'Solved 15 algebra challenges with >85% accuracy', icon: 'Variable', category: 'mastery' },
  { id: 'calculus_pioneer', title: 'Calculus Pioneer', description: 'Successfully conquered derivative and integral problems', icon: 'Activity', category: 'mastery' }
];
