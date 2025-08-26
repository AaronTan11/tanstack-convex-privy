import { useCallback, useMemo } from "react";
import { usePrivy } from "@privy-io/react-auth";

export default function usePrivyAuth() {
	const { ready, authenticated, getAccessToken } = usePrivy();
	const fetchAccessToken = useCallback(
		async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
			return await getAccessToken();
		},
		[getAccessToken]
	);
	return useMemo(
		() => ({
			// Whether the auth provider is in a loading state
			isLoading: ready,
			// Whether the auth provider has the user signed in
			isAuthenticated: authenticated ?? false,
			// The async function to fetch the ID token
			fetchAccessToken,
		}),
		[ready, authenticated, fetchAccessToken]
	);
}
