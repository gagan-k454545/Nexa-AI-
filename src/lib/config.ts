// All API calls use relative paths — no backend URL needed anymore!
// The Next.js API routes ARE the backend.
export const API = {
  signup:             '/api/auth/signup',
  login:              '/api/auth/login',
  me:                 '/api/users/me',
  updateEmail:        '/api/users/update-email',
  updatePassword:     '/api/users/update-password',
  subscriptionUpdate: '/api/subscription/update',
  ask:                '/api/ask',
  scrape:             '/api/scrape',
  reportsGenerate:    '/api/reports/generate',
  contact:            '/api/contact',
  stripeCheckout:     '/api/stripe-checkout',
  razorpayOrder:      '/api/razorpay-order',
};
