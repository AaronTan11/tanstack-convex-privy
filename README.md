# TanStack Router + Convex + Privy Authentication Example

This project demonstrates how to integrate **TanStack Router** with **Convex** backend using **Privy** for Web3 authentication. It shows how to implement real user authentication with Privy JWT tokens and user-specific data isolation in Convex.

## 🚀 Features

- **TanStack Router** - File-based routing with full type safety
- **Convex** - Reactive backend with real-time data
- **Privy Authentication** - Web3 authentication with JWT token verification
- **User-Specific Data** - Each user only sees their own data
- **HTTP Actions** - Server-side token verification and user operations
- **TypeScript** - Full type safety across the stack
- **TailwindCSS** - Modern styling with shadcn/ui components

## 🏗️ Architecture

```
Frontend (TanStack Router) → HTTP Actions → Convex Backend
     ↓                           ↓              ↓
Privy Auth → JWT Tokens → Token Verification → User-Specific Data
```

## 📋 Prerequisites

- Node.js 18+ and pnpm
- Privy account and app credentials
- Convex account

## 🛠️ Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Convex

```bash
pnpm dev:setup
```

Follow the prompts to create a new Convex project and connect it to your application.

### 3. Set Up Privy Environment Variables

**Important**: You must set your Privy credentials in the Convex dashboard for authentication to work.

#### Option A: Convex Dashboard

1. Go to your [Convex Dashboard](https://dashboard.convex.dev)
2. Navigate to Settings → Environment Variables
3. Add these variables:
   - `PRIVY_APP_ID` = Your Privy App ID
   - `PRIVY_APP_SECRET` = Your Privy App Secret

#### Option B: CLI

```bash
# Set Privy App ID
npx convex env set PRIVY_APP_ID=your_privy_app_id_here

# Set Privy App Secret
npx convex env set PRIVY_APP_SECRET=your_privy_app_secret_here
```

### 4. Update Frontend Configuration

In `apps/web/src/routes/index.tsx`, update the Convex HTTP actions URL to match your deployment:

```typescript
// Replace with your actual Convex deployment URL
const CONVEX_HTTP_URL = "https://your-deployment-name.convex.site";
```

### 5. Start Development

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001) to see the application.

## 🔐 Authentication Flow

1. **User Login**: User authenticates with Privy (email, wallet, etc.)
2. **Token Generation**: Privy provides a JWT access token
3. **Frontend Request**: Frontend sends token to Convex HTTP actions
4. **Server Verification**: Convex verifies the JWT using Privy's server SDK
5. **User Isolation**: All operations are scoped to the verified user ID
6. **Real-time Updates**: Convex provides real-time data updates

## 📁 Project Structure

```
tanstack-convex-privy/
├── apps/
│   └── web/                    # Frontend (TanStack Router + React)
│       ├── src/
│       │   ├── routes/         # File-based routes
│       │   ├── components/     # UI components
│       │   └── usePrivyAuth.tsx # Privy-Convex bridge
├── packages/
│   └── backend/               # Convex backend
│       └── convex/
│           ├── http.ts        # HTTP actions with Privy auth
│           ├── todos.ts       # User-specific todo operations
│           ├── schema.ts      # Database schema
│           └── auth.ts        # Auth configuration
```

## 🔧 Key Implementation Details

### HTTP Actions with Privy Authentication

```typescript
// packages/backend/convex/http.ts
const privy = new PrivyClient(PRIVY_APP_ID, PRIVY_APP_SECRET);

http.route({
	path: "/todos/authenticated",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const { accessToken, text } = await request.json();

		// Real Privy token verification
		const verifiedClaims = await privy.verifyAuthToken(accessToken);
		const userId = verifiedClaims.userId;

		// User-specific data creation
		const todoId = await ctx.runMutation(api.todos.createWithUserId, {
			text,
			userId,
		});

		return new Response(
			JSON.stringify({ success: true, todoId, userId })
		);
	}),
});
```

### Frontend Privy Integration

```typescript
// apps/web/src/usePrivyAuth.tsx
export default function usePrivyAuth() {
	const { ready, authenticated, getAccessToken } = usePrivy();

	const fetchAccessToken = useCallback(async () => {
		return await getAccessToken(); // Real Privy JWT token
	}, [getAccessToken]);

	return {
		isLoading: ready,
		isAuthenticated: authenticated ?? false,
		fetchAccessToken,
	};
}
```

## 🎯 What This Example Demonstrates

- ✅ **Real Privy Authentication** - No fake tokens or demo data
- ✅ **Server-side Token Verification** - Cryptographically secure JWT validation
- ✅ **User Data Isolation** - Each user only sees their own data
- ✅ **HTTP Actions Integration** - Convex HTTP actions with authentication
- ✅ **Real-time Updates** - Convex's reactive data system
- ✅ **Type Safety** - Full TypeScript support across the stack

## 🚨 Important Notes

1. **Environment Variables**: Never commit your Privy App Secret to version control
2. **Token Security**: All Privy tokens are verified server-side using the official SDK
3. **User Isolation**: Database queries are scoped to authenticated user IDs
4. **CORS Configuration**: HTTP actions include proper CORS headers for browser requests

## 📚 Learn More

- [TanStack Router Documentation](https://tanstack.com/router)
- [Convex Documentation](https://docs.convex.dev)
- [Privy Documentation](https://docs.privy.io)
- [HTTP Actions Guide](https://docs.convex.dev/http-actions)

## 🤝 Contributing

This is an example project. Feel free to fork and modify for your own use case!

## 📄 License

MIT
