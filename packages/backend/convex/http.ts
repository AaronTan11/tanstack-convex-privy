import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { api } from "./_generated/api";
import { httpAction } from "./_generated/server";
import { PrivyClient } from "@privy-io/server-auth";

const http = httpRouter();

auth.addHttpRoutes(http);

// Initialize Privy client with environment variables
// Note: You'll need to set these in your Convex dashboard
const privy = new PrivyClient(
	process.env.PRIVY_APP_ID!,
	process.env.PRIVY_APP_SECRET!
);

// Add Privy token verification endpoint
http.route({
	path: "/verify-privy-token",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		try {
			const { accessToken } = await request.json();

			if (!accessToken) {
				return new Response(
					JSON.stringify({ error: "No access token provided" }),
					{
						status: 400,
						headers: new Headers({
							"Content-Type": "application/json",
							"Access-Control-Allow-Origin": "*",
							Vary: "origin",
						}),
					}
				);
			}

			// Properly verify the Privy access token
			const verifiedClaims = await privy.verifyAuthToken(accessToken);

			return new Response(
				JSON.stringify({
					authenticated: true,
					userId: verifiedClaims.userId,
					appId: verifiedClaims.appId,
					issuer: verifiedClaims.issuer,
					issuedAt: verifiedClaims.issuedAt,
					expiration: verifiedClaims.expiration,
					sessionId: verifiedClaims.sessionId,
				}),
				{
					status: 200,
					headers: new Headers({
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*",
						Vary: "origin",
					}),
				}
			);
		} catch (error) {
			console.error("Token verification error:", error);
			return new Response(
				JSON.stringify({
					error: "Token verification failed",
					details:
						error instanceof Error ? error.message : "Unknown error",
				}),
				{
					status: 401,
					headers: new Headers({
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*",
						Vary: "origin",
					}),
				}
			);
		}
	}),
});

// OPTIONS handler for verify-privy-token
http.route({
	path: "/verify-privy-token",
	method: "OPTIONS",
	handler: httpAction(async (ctx, request) => {
		return new Response(null, {
			status: 200,
			headers: new Headers({
				"Access-Control-Allow-Origin": "*",
				"Access-Control-Allow-Methods": "POST, OPTIONS",
				"Access-Control-Allow-Headers": "Content-Type, Authorization",
				"Access-Control-Max-Age": "86400",
				Vary: "origin",
			}),
		});
	}),
});

// Add authenticated todo operations
http.route({
	path: "/todos/authenticated",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		try {
			const { accessToken, text } = await request.json();

			if (!accessToken || !text) {
				return new Response(
					JSON.stringify({ error: "Missing access token or text" }),
					{
						status: 400,
						headers: new Headers({
							"Content-Type": "application/json",
							"Access-Control-Allow-Origin": "*",
							Vary: "origin",
						}),
					}
				);
			}

			// Properly verify the Privy access token
			const verifiedClaims = await privy.verifyAuthToken(accessToken);
			const userId = verifiedClaims.userId;

			// Create todo with user ID
			const todoId = await ctx.runMutation(
				api.todos.createWithUserId,
				{
					text,
					userId,
				}
			);

			const response = {
				success: true,
				todoId,
				userId,
				text,
			};

			return new Response(JSON.stringify(response), {
				status: 200,
				headers: new Headers({
					"Content-Type": "application/json",
					"Access-Control-Allow-Origin": "*",
					Vary: "origin",
				}),
			});
		} catch (error) {
			console.error("Create todo error:", error);
			const errorResponse = {
				error: "Failed to create todo",
				details:
					error instanceof Error ? error.message : "Unknown error",
			};

			return new Response(JSON.stringify(errorResponse), {
				status: 500,
				headers: new Headers({
					"Content-Type": "application/json",
					"Access-Control-Allow-Origin": "*",
					Vary: "origin",
				}),
			});
		}
	}),
});

http.route({
	path: "/todos/authenticated",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		try {
			const url = new URL(request.url);
			const accessToken = url.searchParams.get("accessToken");

			if (!accessToken) {
				return new Response(
					JSON.stringify({ error: "No access token provided" }),
					{
						status: 400,
						headers: new Headers({
							"Content-Type": "application/json",
							"Access-Control-Allow-Origin": "*",
							Vary: "origin",
						}),
					}
				);
			}

			// Properly verify the Privy access token
			const verifiedClaims = await privy.verifyAuthToken(accessToken);
			const userId = verifiedClaims.userId;

			// Get todos for this user
			const todos = await ctx.runQuery(api.todos.getByUserId, {
				userId,
			});

			return new Response(
				JSON.stringify({
					todos,
					userId,
					count: todos.length,
				}),
				{
					status: 200,
					headers: new Headers({
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*",
						Vary: "origin",
					}),
				}
			);
		} catch (error) {
			console.error("Get todos error:", error);
			return new Response(
				JSON.stringify({
					error: "Failed to get todos",
					details:
						error instanceof Error ? error.message : "Unknown error",
				}),
				{
					status: 500,
					headers: new Headers({
						"Content-Type": "application/json",
						"Access-Control-Allow-Origin": "*",
						Vary: "origin",
					}),
				}
			);
		}
	}),
});

// OPTIONS handler for todos/authenticated
http.route({
	path: "/todos/authenticated",
	method: "OPTIONS",
	handler: httpAction(async (ctx, request) => {
		return new Response(null, {
			status: 200,
			headers: new Headers({
				"Access-Control-Allow-Origin": "*",
				"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
				"Access-Control-Allow-Headers": "Content-Type, Authorization",
				"Access-Control-Max-Age": "86400",
				Vary: "origin",
			}),
		});
	}),
});

export default http;
