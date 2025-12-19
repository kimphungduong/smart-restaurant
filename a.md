```
apps/web/src/features/customer/
├── index.tsx                         # Central export & route definitions
├── account/                          # Customer Account Features
│   └── pages/
│       ├── language/                 # Account-specific Language Settings
│       │   └── index.tsx
│       ├── orders/                   # Order History List
│       │   └── index.tsx
│       ├── overview/                 # Main Account Dashboard (Menu)
│       │   └── index.tsx
│       ├── profile/                  # Personal Info Edit Form
│       │   └── index.tsx
│       └── transactions/             # Transaction History
│           └── index.tsx
├── auth/                             # Authentication
│   └── pages/
│       ├── login/
│       │   └── index.tsx
│       └── welcome/
│           ├── index.tsx
│           └── welcome-screen.tsx
├── language/                         # Initial App Language Selection
│   └── pages/
│       └── language-selection/
│           ├── index.tsx
│           └── language-selection-screen.tsx
├── menu/                             # Menu Browsing
│   ├── components/
│   │   └── item-detail-modal.tsx
│   └── pages/
│       ├── item-reviews/
│       │   └── index.tsx
│       └── menu/
│           └── index.tsx
└── order/                            # Order Flow (Cart -> Payment -> Tracking)
    └── pages/
        ├── cart/
        │   └── index.tsx
        ├── checkout/
        │   └── index.tsx
        ├── payment-processing/
        │   └── index.tsx
        ├── rating/
        │   └── index.tsx
        └── tracking/
            └── index.tsx
```