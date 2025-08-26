import { createFileRoute } from "@tanstack/react-router";
import {
	useLogin,
	useLoginWithEmail,
	usePrivy,
} from "@privy-io/react-auth";
import { useState } from "react";

const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL;

export const Route = createFileRoute("/")({
	component: HomeComponent,
});

function HomeComponent() {
	const { ready, authenticated, logout, user, getAccessToken } =
		usePrivy();
	const { login } = useLogin();
	const [newTodoText, setNewTodoText] = useState("");
	const [testResults, setTestResults] = useState<string[]>([]);
	const [userTodos, setUserTodos] = useState<any[]>([]);
	const [verifiedTokenInfo, setVerifiedTokenInfo] =
		useState<any>(null);

	// Disable login when Privy is not ready or the user is already authenticated
	const disableLogin = !ready || (ready && authenticated);
	const disableLogout = !ready || (ready && !authenticated);

	const addTestResult = (result: string) => {
		setTestResults((prev) => [
			...prev,
			`${new Date().toLocaleTimeString()}: ${result}`,
		]);
	};

	const testPrivyTokenVerification = async () => {
		try {
			addTestResult("Testing Privy token verification...");

			const accessToken = await getAccessToken();
			if (!accessToken) {
				addTestResult("❌ No access token available");
				return;
			}

			addTestResult(
				`✅ Got access token: ${accessToken.substring(0, 20)}...`
			);

			// Test token verification endpoint
			const response = await fetch(
				`${CONVEX_SITE_URL}/verify-privy-token`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ accessToken }),
				}
			);

			const result = await response.json();

			if (response.ok) {
				setVerifiedTokenInfo(result);
				addTestResult(`✅ Token verified! User ID: ${result.userId}`);
				addTestResult(
					`✅ App ID: ${result.appId}, Issuer: ${result.issuer}`
				);
				addTestResult(`✅ Session ID: ${result.sessionId}`);
				addTestResult(
					`✅ Expires: ${new Date(
						result.expiration * 1000
					).toLocaleString()}`
				);
			} else {
				addTestResult(
					`❌ Token verification failed: ${result.error}`
				);
				if (result.details) {
					addTestResult(`❌ Details: ${result.details}`);
				}
			}
		} catch (error) {
			addTestResult(
				`❌ Error testing token verification: ${
					error instanceof Error ? error.message : "Unknown error"
				}`
			);
		}
	};

	const createAuthenticatedTodo = async () => {
		if (!newTodoText.trim()) return;

		try {
			addTestResult("Creating authenticated todo...");

			const accessToken = await getAccessToken();
			if (!accessToken) {
				addTestResult("❌ No access token available");
				return;
			}

			addTestResult("Sending request to create todo...");

			const response = await fetch(
				`${CONVEX_SITE_URL}/todos/authenticated`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						accessToken,
						text: newTodoText,
					}),
				}
			);

			addTestResult(`Response status: ${response.status}`);
			addTestResult(
				`Response headers: ${JSON.stringify(
					Object.fromEntries(response.headers.entries())
				)}`
			);

			// Check if response is ok before trying to parse JSON
			if (!response.ok) {
				const errorText = await response.text();
				addTestResult(
					`❌ HTTP Error: ${response.status} - ${errorText}`
				);
				return;
			}

			// Get response text first to debug
			const responseText = await response.text();
			addTestResult(`Response text: ${responseText}`);

			if (!responseText) {
				addTestResult("❌ Empty response received");
				return;
			}

			let result;
			try {
				result = JSON.parse(responseText);
			} catch (parseError) {
				addTestResult(`❌ JSON parse error: ${parseError}`);
				addTestResult(`❌ Raw response: ${responseText}`);
				return;
			}

			if (result.success) {
				addTestResult(
					`✅ Created authenticated todo: ${newTodoText}`
				);
				addTestResult(`✅ Todo ID: ${result.todoId}`);
				addTestResult(`✅ User ID: ${result.userId}`);
				setNewTodoText("");
				// Refresh todos
				fetchUserTodos();
			} else {
				addTestResult(`❌ Failed to create todo: ${result.error}`);
				if (result.details) {
					addTestResult(`❌ Details: ${result.details}`);
				}
			}
		} catch (error) {
			addTestResult(
				`❌ Error creating todo: ${
					error instanceof Error ? error.message : "Unknown error"
				}`
			);
			if (error instanceof Error && error.stack) {
				addTestResult(`❌ Stack trace: ${error.stack}`);
			}
		}
	};

	const fetchUserTodos = async () => {
		try {
			addTestResult("Fetching user todos...");

			const accessToken = await getAccessToken();
			if (!accessToken) {
				addTestResult("❌ No access token available");
				return;
			}

			const response = await fetch(
				`${CONVEX_SITE_URL}/todos/authenticated?accessToken=${encodeURIComponent(
					accessToken
				)}`
			);
			const result = await response.json();

			if (response.ok) {
				setUserTodos(result.todos || []);
				addTestResult(
					`✅ Fetched ${result.todos?.length || 0} user todos`
				);
			} else {
				addTestResult(`❌ Failed to fetch todos: ${result.error}`);
				if (result.details) {
					addTestResult(`❌ Details: ${result.details}`);
				}
			}
		} catch (error) {
			addTestResult(
				`❌ Error fetching todos: ${
					error instanceof Error ? error.message : "Unknown error"
				}`
			);
		}
	};

	return (
		<div className="max-w-4xl mx-auto p-6 space-y-6">
			<h1 className="text-3xl font-bold text-center mb-8">
				Convex + Privy HTTP Actions Test
			</h1>

			{/* Authentication Status */}
			<div className="bg-gray-100 p-4 rounded-lg">
				<h2 className="text-xl font-semibold mb-4">
					Authentication Status
				</h2>
				<div className="space-y-2">
					<p>
						<strong>Ready:</strong> {ready ? "✅ Yes" : "❌ No"}
					</p>
					<p>
						<strong>Authenticated:</strong>{" "}
						{authenticated ? "✅ Yes" : "❌ No"}
					</p>
					{user && (
						<div>
							<p>
								<strong>User ID:</strong> {user.id}
							</p>
							<p>
								<strong>Email:</strong>{" "}
								{user.email?.address || "Not available"}
							</p>
						</div>
					)}
				</div>

				<div className="mt-4 space-x-4">
					<button
						className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
						disabled={disableLogin}
						onClick={login}>
						Log in with Privy
					</button>

					<button
						className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
						disabled={disableLogout}
						onClick={logout}>
						Log out
					</button>
				</div>
			</div>

			{/* Verified Token Info */}
			{verifiedTokenInfo && (
				<div className="bg-green-50 border border-green-200 p-4 rounded-lg">
					<h2 className="text-xl font-semibold mb-4 text-green-800">
						✅ Verified Token Information (from Convex)
					</h2>
					<div className="space-y-2 text-green-700">
						<p>
							<strong>User ID:</strong> {verifiedTokenInfo.userId}
						</p>
						<p>
							<strong>App ID:</strong> {verifiedTokenInfo.appId}
						</p>
						<p>
							<strong>Issuer:</strong> {verifiedTokenInfo.issuer}
						</p>
						<p>
							<strong>Session ID:</strong>{" "}
							{verifiedTokenInfo.sessionId}
						</p>
						<p>
							<strong>Issued At:</strong>{" "}
							{new Date(
								verifiedTokenInfo.issuedAt * 1000
							).toLocaleString()}
						</p>
						<p>
							<strong>Expires:</strong>{" "}
							{new Date(
								verifiedTokenInfo.expiration * 1000
							).toLocaleString()}
						</p>
					</div>
				</div>
			)}

			{/* API Testing */}
			<div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
				<h2 className="text-xl font-semibold mb-4 text-blue-800">
					HTTP Actions Testing
				</h2>

				<div className="space-y-4">
					<div className="flex space-x-4">
						<button
							onClick={testPrivyTokenVerification}
							disabled={!authenticated}
							className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
							Test Token Verification
						</button>

						<button
							onClick={fetchUserTodos}
							disabled={!authenticated}
							className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
							Fetch My Todos
						</button>
					</div>

					{/* Todo Creation */}
					<div className="flex space-x-2">
						<input
							type="text"
							value={newTodoText}
							onChange={(e) => setNewTodoText(e.target.value)}
							placeholder="Enter todo text..."
							className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
						<button
							onClick={createAuthenticatedTodo}
							disabled={!authenticated || !newTodoText.trim()}
							className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
							Create Authenticated Todo
						</button>
					</div>
				</div>
			</div>

			{/* Test Results */}
			{testResults.length > 0 && (
				<div className="bg-gray-50 border border-gray-200 p-4 rounded-lg">
					<h2 className="text-xl font-semibold mb-4">Test Results</h2>
					<div className="max-h-60 overflow-y-auto space-y-1">
						{testResults.map((result, index) => (
							<div
								key={index}
								className="text-sm font-mono bg-white p-2 rounded border">
								{result}
							</div>
						))}
					</div>
					<button
						onClick={() => setTestResults([])}
						className="mt-2 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm">
						Clear Results
					</button>
				</div>
			)}

			{/* User's Todos */}
			{authenticated && (
				<div className="bg-green-50 border border-green-200 p-4 rounded-lg">
					<h2 className="text-xl font-semibold mb-4 text-green-800">
						My Authenticated Todos
					</h2>
					{userTodos.length === 0 ? (
						<p className="text-green-600">
							No authenticated todos yet. Create one above!
						</p>
					) : (
						<div className="space-y-2">
							{userTodos.map((todo, index) => (
								<div
									key={index}
									className="bg-white p-3 rounded border">
									<div className="flex justify-between items-center">
										<span
											className={
												todo.completed
													? "line-through text-gray-500"
													: ""
											}>
											{todo.text}
										</span>
										<div className="text-xs text-gray-500">
											User: {todo.userId}
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
