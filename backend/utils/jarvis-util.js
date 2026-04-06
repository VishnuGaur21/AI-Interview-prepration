// 🤖 JARVIS - Smart Response Generator with Intelligent Fallback
// Provides context-aware responses for different question types

const jarvisResponses = {
  greeting: [
    "Hey there! 👋 I'm Jarvis, your AI interview assistant. How can I help you prepare today?",
    "Hello! 👋 Ready to ace your interview? What would you like to work on?",
    "Hi! 🎯 I'm here to help you crush your interview. What's on your mind?",
  ],
  
  introductionQuestion: [
    'For "Tell me about yourself":\n\n1. Start with your current role and experience\n2. Mention 2-3 key achievements\n3. Highlight skills relevant to the job\n4. End with enthusiasm about the position\n\nExample: "I\'m a full-stack developer with 3 years of experience building scalable applications. I\'ve led a team that increased performance by 40% and love mentoring junior developers. I\'m excited about this opportunity as it aligns with my passion for clean architecture."',
    'For this classic question, follow the formula:\n\n📌 FORMULA: Past → Present → Future\n\nPAST: Brief background and how you started\nPRESENT: Current role, skills, and achievements\nFUTURE: Why you\'re interested in this specific role\n\nKeep it to 2-3 minutes. Practice makes it smooth!',
  ],
  
  technical: {
    react: [
      "React question? Great! 🚀\n\nKey concepts to know:\n• Virtual DOM (improves performance)\n• Hooks (useState, useEffect, useContext)\n• Component lifecycle\n• Props vs State\n• Controlled vs Uncontrolled components\n• Key attribute in lists (why it matters)\n\nTip: Explain WHY React does something, not just HOW.",
      "React prep tips:\n\n1. Understand component rendering\n2. Know the difference between class and functional components\n3. Hooks are crucial (especially useEffect dependencies)\n4. Performance: memo, useMemo, useCallback\n5. Be ready to optimize a component\n\nAlways relate your answer to real projects you've built!",
    ],
    node: [
      "Node.js? Strong backend candidate! 💪\n\nMust-know topics:\n• Event loop (very important!)\n• Callbacks, Promises, Async/Await\n• Middleware and Express\n• REST API design\n• Error handling\n• Authentication strategies\n\nTip: Explain how Node handles concurrent requests with examples.",
      "Node.js interview focus:\n\n1. Understand event loop deeply (most asked!)\n2. How Node differs from browser JavaScript\n3. Module system (CommonJS vs ES modules)\n4. File system operations\n5. Scaling and clustering\n\nPractice building a small API from scratch to showcase knowledge.",
    ],
    database: [
      "Database question? Smart move! 🗄️\n\nCover both:\n\nSQL (PostgreSQL/MySQL):\n• Normalization, ACID properties\n• Joins, Indexes, Query optimization\n• Foreign keys, relationships\n\nNoSQL (MongoDB/Firebase):\n• Document structure\n• Sharding, Replication\n• When to use over SQL\n\nTip: Discuss trade-offs between SQL and NoSQL.",
      "Database concepts to master:\n\n1. Normalization and denormalization\n2. Indexing and query optimization\n3. Transaction handling\n4. Data modeling\n5. CAP theorem (for systems design)\n\nBe ready to design a schema for a real problem!",
    ],
    dsa: [
      "DSA question? Time to shine! 🧠\n\nP1 - Must know:\n• Arrays, Strings, LinkedLists\n• Trees, Graphs\n• Sorting, Searching\n• Hashing\n\nP2 - Commonly asked:\n• BFS, DFS\n• Dynamic Programming\n• Two pointers\n• Sliding window\n\nTip: Explain time/space complexity clearly!",
      "DSA interview strategy:\n\n1. Clarify the problem first\n2. Think of brute force THEN optimize\n3. Code cleanly\n4. Test with examples\n5. Discuss complexity\n\nPractice on LeetCode medium level. Most interviews ask medium problems, not hard!",
    ],
    python: [
      "Python question? Cool! 🐍\n\nKey areas:\n• List comprehensions\n• Decorators\n• Generators and iterators\n• OOP (classes, inheritance)\n• Built-in functions and modules\n• Error handling (try-except)\n\nTip: Show you know both functional and OOP styles.",
      "Python mastery checklist:\n\n1. Understand GIL (Global Interpreter Lock)\n2. Memory management and garbage collection\n3. Async programming (asyncio)\n4. Virtual environments\n5. Popular packages (Flask, Django, NumPy)\n\nBonus: Show knowledge of type hints and modern Python practices!",
    ],
  },
  
  behavioral: {
    strength: [
      "Strengths question framework:\n\n1. Pick 2-3 genuine strengths\n2. Back each with a specific example\n3. Show the impact/result\n4. Relate to the job\n\nExample: 'I'm detail-oriented. Last project, I found and fixed 50+ edge cases that would've caused bugs in production. That's critical for this QA role.'",
      "Answer structure for strengths:\n\n📋 Strength → 📖 Story → 📊 Result → 🎯 Relevance\n\nBe specific:\n• Use numbers (30% improvement, 5 projects)\n• Name actual tools/technologies\n• Show the outcome\n• Connect to job requirements\n\nNever generic! 'I'm a people person' won't cut it.",
    ],
    weakness: [
      "Weaknesses question (tricky!):\n\n✅ DO: Talk about real growth areas\n✅ DO: Show you're actively improving\n✅ DO: Give concrete example\n✅ DO: Explain what you learned\n\n❌ DON'T: Say you're too hard-working or perfectionist\n❌ DON'T: Mention critical job skills as weaknesses\n\nExample: 'Early in my career, I struggled with delegation. Now I actively seek mentoring opportunities and have successfully led 2 projects.'",
      "Smart weakness answer:\n\nFormula: Was, Now, Doing\n\nWAS: 'I used to avoid public speaking'\nNOW: 'I recognized it's crucial for leadership'\nDOING: 'I joined Toastmasters and presented 5 times'\n\nResult: Shows self-awareness, growth mindset, and action!",
    ],
    teamwork: [
      "Teamwork question prep:\n\nUse STAR method:\n• Situation: Context and problem\n• Task: Your responsibility\n• Action: What YOU did (5-7 steps)\n• Result: Quantified outcome\n\nKey: Focus on YOUR contribution, not 'we did'\n\nExample: 'My task was to improve deployment. I introduced CI/CD pipeline (ACTION), which reduced deployment time by 60% and prevented 3 critical bugs.'",
      "5 teamwork scenarios to prepare:\n\n1. Conflict with team member → resolution\n2. Unclear project requirements → how you clarified\n3. Team member underperforming → coaching approach\n4. Deadline pressure → time management\n5. Different approach from colleague → collaboration\n\nFor each: Have a real story with metrics!",
    ],
    conflict: [
      "Conflict resolution question:\n\n🎯 Show you can:\n• Stay calm and professional\n• Listen to other perspective\n• Find common ground\n• Reach win-win solution\n\nStructure:\n'The conflict was... My approach was... I listened to...\nWe agreed on... The result was...'",
      "Conflict story template:\n\nSituation: Disagreed with senior dev on architecture\nTask: Had to complete feature on deadline\nAction: \n  1. Asked to discuss offline (professional)\n  2. Understood their concerns\n  3. Proposed hybrid approach\n  4. Tested it together\n  5. Implemented and documented\nResult: Code quality improved, relationship strengthened",
    ],
  },
  
  hiremeAnswers: [
    "Why hire you?\n\nMake your case with: Skills + Proof + Culture\n\n'You should hire me because I bring 3 years of full-stack experience with a proven track record. I've shipped 15+ features, improved app performance by 40%, and led junior developers. I'm passionate about clean code and thrive in collaborative environments. I'm excited to bring this impact to your team.'",
    "Strong closing statement:\n\n'My combination of technical expertise, proven delivery record, and commitment to continuous learning makes me a valuable asset. I've solved real problems at scale, and I'm ready to do the same here. When can I start?'",
  ],
  
  projectExperience: [
    "Talking about your projects:\n\n📌 Structure:\n1. What was the problem?\n2. Why did it matter?\n3. What's your role? (technical details)\n4. What challenges?\n5. How did you solve them?\n6. What was the result? (metrics!)\n\nAlways: Code samples, GitHub link, live demo",
    "Project presentation tips:\n\n✅ Use numbers: '25% faster', '1000+ users'\n✅ Show your technical decisions\n✅ Be ready to code/explain\n✅ Discuss what you'd do differently\n✅ Mention learnings\n\nExample: 'I built an e-commerce app handling 5000+ requests/day. I used Redis for caching (improved response by 30%), implemented microservices, and reduced load time from 5s to 0.8s.'",
  ],
  
  resumeHelp: [
    "Resume tips for tech roles:\n\n✅ Format:\n• 1 page (if < 5 years experience)\n• Use Action words: Led, Built, Optimized\n• Quantify everything: 30%, $50K, 1000+\n\n✅ Structure:\nContact → Summary → Skills → Experience → Projects → Education\n\n✅ Experience bullets:\n'Built REST API in Node.js resulting in 40% faster data retrieval'",
    "Common resume mistakes:\n\n❌ Lots of text, no numbers\n❌ Weak action verbs (Responsible for, Helped)\n❌ No projects section\n❌ Poor formatting\n❌ Mismatched skills with job description\n\n✅ Fix:\nTailor to each job, use strong verbs, add metrics, showcase projects, keep it clean.",
  ],

  generalHelp: [
    "Need interview advice?\n\nI can help with:\n• Technical concepts (React, Node, DSA, etc.)\n• Behavioral answers (STAR method)\n• Resume and project explanation\n• Interview strategies\n• Code debugging\n• System design basics\n\nWhat would you like to focus on?",
    "Looking for guidance?\n\nPopular topics:\n✅ 'Tell me about yourself' answer\n✅ Strengths and weaknesses\n✅ Technical deep dives\n✅ Project walkthrough\n✅ Interview preparation strategy\n\nAsk me anything! I'm here to help.",
  ],

  codingHelp: [
    "Code debugging help:\n\n1. Describe the bug (what should happen vs what happens)\n2. Show the relevant code\n3. Tell me the error message\n4. What have you tried?\n\nI'll help you find the issue and suggest fixes!",
    "Logic explanation time?\n\nTell me:\n• What are you trying to do?\n• What language?\n• What's confusing?\n\nI'll break it down step-by-step with examples!",
  ],
};

// 🎯 Smart Categorization Engine
function categorizeQuestion(userInput) {
  const input = userInput.toLowerCase().trim();

  // Greetings
  if (/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/.test(input)) {
    return { category: 'greeting', type: 'greeting' };
  }

  // Introduction Questions
  if (/tell me about yourself|introduce yourself|who are you|about yourself/.test(input)) {
    return { category: 'behavioral', type: 'introductionQuestion' };
  }

  // React
  if (/react|jsx|hooks|component|state|props|virtual dom|fiber/.test(input)) {
    return { category: 'technical', subcategory: 'react' };
  }

  // Node.js
  if (/node|event loop|express|middleware|callback|async|await|promise/.test(input)) {
    return { category: 'technical', subcategory: 'node' };
  }

  // Database
  if (/database|sql|mongodb|postgres|mysql|nosql|collection|schema|query|index|join/.test(input)) {
    return { category: 'technical', subcategory: 'database' };
  }

  // DSA/Algorithms
  if (/algorithm|data structure|sorting|searching|tree|graph|complexity|leetcode|array|linked list|binary|dsa/.test(input)) {
    return { category: 'technical', subcategory: 'dsa' };
  }

  // Python
  if (/python|django|flask|pandas|list comprehension|decorator/.test(input)) {
    return { category: 'technical', subcategory: 'python' };
  }

  // Strengths
  if (/strength|strong point|what are you good at|talents|abilities/.test(input)) {
    return { category: 'behavioral', type: 'strength' };
  }

  // Weaknesses
  if (/weakness|weak point|struggle|challenge|difficul|not good at/.test(input)) {
    return { category: 'behavioral', type: 'weakness' };
  }

  // Teamwork
  if (/team|collaborate|group|leader|manage|communication|conflict|disagree/.test(input)) {
    return { category: 'behavioral', type: 'teamwork' };
  }

  // Conflict
  if (/conflict|disagree|argument|problem with|handled difficulty/.test(input)) {
    return { category: 'behavioral', type: 'conflict' };
  }

  // Why hire you
  if (/why hire|why should we|why are you|best candidate|unique|value I bring/.test(input)) {
    return { category: 'behavioral', type: 'hiremeAnswers' };
  }

  // Projects
  if (/project|portfolio|github|built|created|side project|showcase/.test(input)) {
    return { category: 'behavioral', type: 'projectExperience' };
  }

  // Resume
  if (/resume|cv|profile|skills section|experience section|format/.test(input)) {
    return { category: 'behavioral', type: 'resumeHelp' };
  }

  // Coding Help
  if (/code|bug|debug|error|fix|logic|explain this|how does|function/.test(input)) {
    return { category: 'coding', type: 'codingHelp' };
  }

  // General
  return { category: 'general', type: 'generalHelp' };
}

// 🤖 Generate Smart Response
export function generateJarvisResponse(userInput) {
  const categorization = categorizeQuestion(userInput);
  
  let potentialResponses = [];

  if (categorization.category === 'greeting') {
    potentialResponses = jarvisResponses.greeting;
  } else if (categorization.category === 'behavioral') {
    const behaviorType = categorization.type;
    if (jarvisResponses.behavioral[behaviorType]) {
      potentialResponses = jarvisResponses.behavioral[behaviorType];
    } else if (jarvisResponses[behaviorType]) {
      potentialResponses = jarvisResponses[behaviorType];
    } else {
      potentialResponses = jarvisResponses.generalHelp;
    }
  } else if (categorization.category === 'technical') {
    const techSub = categorization.subcategory;
    if (jarvisResponses.technical[techSub]) {
      potentialResponses = jarvisResponses.technical[techSub];
    } else {
      potentialResponses = jarvisResponses.generalHelp;
    }
  } else if (categorization.category === 'coding') {
    potentialResponses = jarvisResponses.codingHelp;
  } else {
    potentialResponses = jarvisResponses.generalHelp;
  }

  // Pick a random response to avoid repetition
  const randomIndex = Math.floor(Math.random() * potentialResponses.length);
  return potentialResponses[randomIndex];
}

export default {
  generateJarvisResponse,
  categorizeQuestion,
};
