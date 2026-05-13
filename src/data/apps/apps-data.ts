export interface App {
  id: string;
  category: 'chatbots' | 'office-automation';
  name: string;
  description: string;
  subscriptionUrl: string;
  features?: string[];
}

export const allApps: App[] = [
  // Chatbot Apps
  {
    id: 'rule-based-chatbot',
    category: 'chatbots',
    name: 'Rule-Based Chatbot',
    description: 'Predefined flows for predictable and consistent support.',
    subscriptionUrl: '/subscribe/rule-based-chatbot',
    features: [
      'Predefined conversation flows',
      'Consistent responses',
      'Simple to set up',
      'No AI training required',
    ],
  },
  {
    id: 'ai-powered-chatbot',
    category: 'chatbots',
    name: 'AI-Powered Chatbot',
    description: 'Natural conversations powered by NLP and machine learning.',
    subscriptionUrl: '/subscribe/ai-powered-chatbot',
    features: [
      'Understands natural language',
      'Context-aware responses',
      'Continuous learning and improvement',
      'Handles complex queries',
    ],
  },
  {
    id: 'hybrid-chatbot',
    category: 'chatbots',
    name: 'Hybrid Chatbot',
    description: 'Combine rules + AI for maximum flexibility.',
    subscriptionUrl: '/subscribe/hybrid-chatbot',
    features: [
      'Switches between rules and AI',
      'Scalable and reliable',
      'Balances control and intelligence',
      'Human-in-the-loop support',
    ],
  },
  {
    id: 'voice-chatbot',
    category: 'chatbots',
    name: 'Voice Chatbot',
    description: 'Talk, don’t type — speech-enabled AI interactions.',
    subscriptionUrl: '/subscribe/voice-chatbot',
    features: [
      'Speech recognition and synthesis',
      'Hands-free interaction',
      'Multilingual support',
      'Accessibility features',
    ],
  },
  {
    id: 'menu-based-chatbot',
    category: 'chatbots',
    name: 'Menu-Based Chatbot',
    description: 'Quick navigation with structured menu-driven conversations.',
    subscriptionUrl: '/subscribe/menu-based-chatbot',
    features: [
      'Simple and clear menus',
      'Guided user experience',
      'Quick answers to common questions',
      'No user training needed',
    ],
  },

  {
    id: 'n8n-simple-trigger',
    category: 'office-automation',
    name: 'The n8n TriggerFlow Agent',
    description: 'A dedicated, customized agent for instant, rule-based automation of micro-tasks. Built for speed and precision.',
    subscriptionUrl: '/customize/n8n-triggerflow',
    features: [
      'Custom "If-Then" Logic (Simple Reflex)',
      'Immediate, real-time responses to external triggers',
      'Stateless operation: High performance for repetitive actions',
      'Ideal for API webhooks, email forwarding, and data sync',
    ],
  },
  {
    id: 'n8n-contextual-model',
    category: 'office-automation',
    name: 'The n8n ContextTracker Agent',
    description: 'A state-aware agent that maintains internal context to inform decisions, ensuring processes account for recent activity.',
    subscriptionUrl: '/customize/n8n-contexttracker',
    features: [
      'Internal State Management (Model-Based Reflex)',
      'Tracks and utilizes recent environmental changes (e.g., ticket status)',
      'Informed, sequential decision-making within workflows',
      'Perfect for CRM lifecycle management and staged approvals',
    ],
  },
  {
    id: 'n8n-goal-optimizer',
    category: 'office-automation',
    name: 'The n8n GoalPath Agent',
    description: 'Our most powerful solution for complex operations. It plans optimal action sequences to achieve defined business objectives.',
    subscriptionUrl: '/customize/n8n-goalpath',
    features: [
      'Strategic Goal-Driven Planning (Goal-Based)',
      'Dynamically plots the most efficient path to task completion',
      'Advanced pathfinding for resource and time optimization',
      'Essential for supply chain routing and complex project deployment',
    ],
  },
  {
    id: 'n8n-utility-maximizer',
    category: 'office-automation',
    name: 'The n8n ValueMax Agent',
    description: 'A calculating agent designed to maximize a quantifiable performance measure (utility) across multiple conflicting goals.',
    subscriptionUrl: '/customize/n8n-valuemax',
    features: [
      'Trade-Off Calculation (Utility-Based)',
      'Maximizes a custom performance score (e.g., speed vs. cost)',
      'Handles uncertain data and fluctuating priorities',
      'Critical for dynamic inventory pricing and budget allocation',
    ],
  },
  {
    id: 'n8n-adaptive-ai',
    category: 'office-automation',
    name: 'The n8n AdaptiveLearn Agent',
    description: 'An intelligent system that continuously learns and refines its internal models based on workflow outcomes and user feedback.',
    subscriptionUrl: '/customize/n8n-adaptivelearn',
    features: [
      'Continuous Improvement Cycle (Learning Agent)',
      'Adapts automatically to new data patterns and environment shifts',
      'Integrated error correction and self-reporting mechanisms',
      'The ultimate solution for predictive analytics and smart content moderation',
    ],
  },
];