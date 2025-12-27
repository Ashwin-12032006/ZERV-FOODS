# Environment Variables for Razorpay Integration

## Required Environment Variables

Add the following to your `.env.local` file:

```env
# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_RwEBW8EG14AKO8

# Existing Stripe Configuration (keep as is)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
```

## Notes

- **NEXT_PUBLIC_RAZORPAY_KEY_ID**: Your Razorpay Key ID (starts with `rzp_test_` for test mode or `rzp_live_` for production)
- The `NEXT_PUBLIC_` prefix makes this variable accessible in the browser
- For production, replace with your live Razorpay key

## How to Get Your Razorpay Key ID

1. Log in to your Razorpay Dashboard
2. Go to Settings → API Keys
3. Copy your Key ID (Key Secret is only needed on the backend)

## Testing

Use the provided test key for development:
```
rzp_test_RwEBW8EG14AKO8
```

For production deployment, replace with your live key.

