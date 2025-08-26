import { RouterProvider, createRouter } from "@tanstack/react-router";
import ReactDOM from "react-dom/client";
import Loader from "./components/loader";
import { routeTree } from "./routeTree.gen";
import { PrivyProvider } from "@privy-io/react-auth";
import usePrivyAuth from "./usePrivyAuth";

import {
	ConvexProviderWithAuth,
	ConvexReactClient,
} from "convex/react";
const convex = new ConvexReactClient(
	import.meta.env.VITE_CONVEX_URL as string
);

const router = createRouter({
	routeTree,
	defaultPreload: "intent",
	defaultPendingComponent: () => <Loader />,
	context: {},
	Wrap: function WrapComponent({
		children,
	}: {
		children: React.ReactNode;
	}) {
		return (
			<PrivyProvider
				appId={import.meta.env.VITE_PRIVY_APP_ID}
				clientId={import.meta.env.VITE_PRIVY_CLIENT_ID}
				config={{
					// Create embedded wallets for users who don't have a wallet
					embeddedWallets: {
						ethereum: {
							createOnLogin: "all-users",
						},
					},
				}}>
				<ConvexProviderWithAuth
					client={convex}
					useAuth={usePrivyAuth}>
					{children}
				</ConvexProviderWithAuth>
			</PrivyProvider>
		);
	},
});

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

const rootElement = document.getElementById("app");

if (!rootElement) {
	throw new Error("Root element not found");
}

if (!rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement);
	root.render(<RouterProvider router={router} />);
}
