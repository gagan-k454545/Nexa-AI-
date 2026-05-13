import { IconType } from "react-icons";
import { FaRobot, FaBuilding, FaCloud, FaMoneyBillWave, FaShieldAlt, FaRocket, FaDollarSign, FaTags, FaFreeCodeCamp, FaCrown, FaWrench, FaCogs } from "react-icons/fa";

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: IconType;
  href: string;
}
  

export const categoriesData: Category[] = [
  {
    id: 'chatbots',
    name: '🤖 AI Powered Chatbots',
    description: 'Automate conversations, humanize engagement.',
    icon: FaRobot,
    href: '/categories/chatbots'
  },
  {
    id: 'office-automation',
    name: '🏢 Office Automation n8n Agents',
    description: 'Decide Faster. Work Smarter. Grow Instantly.',
    icon: FaBuilding,
    href: '/categories/office-automation'
  },
  // {
  //   id: 'workflow-kickstart',
  //   name: 'Kickstart Your Workflows',
  //   description: 'Set up ready-to-use wortlows without coding. Save hours by automating your repetitive tasks in just a few clicks.',
  //   icon: FaWrench, // Placeholder icon
  //   href: '/workflows'
  // },
  // {
  //   id: 'integrations',
  //   name: 'Over 300+ Integrations',
  //   description: 'Link your favorite tools and let them work together seamlessly. From CRM to marketing, n8n makes it possible.',
  //   icon: FaCogs, // Placeholder icon
  //   href: '/integrations'
  // },
];

export const whyChooseUsData = [
  {
    title: 'Unified AI Ecosystem',
    description: 'All apps under one platform.',
    icon: FaCloud,
  },
  {
    title: 'Flexible Subscriptions',
    description: 'Pay only for what you use.',
    icon: FaMoneyBillWave,
  },
  {
    title: 'Enterprise-Ready',
    description: 'Secure, scalable, reliable.',
    icon: FaShieldAlt,
  },
  {
    title: "Technology of Future",
    description: 'Continuously evolving apps.',
    icon: FaRocket,
  }
];


export const pricingData = {
  singleApp: {
    from: '$11.33/month',
    icon: FaCrown,
  },
  bundles: {
    savings: '30% savings on 3+ apps',
    icon: FaTags,
  },
  freeTrial: {
    days: '7 days, cancel anytime',
    icon: FaRocket,
  },
};