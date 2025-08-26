import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getAll = query({
	handler: async (ctx) => {
		return await ctx.db.query("todos").collect();
	},
});

export const create = mutation({
	args: {
		text: v.string(),
	},
	handler: async (ctx, args) => {
		const newTodoId = await ctx.db.insert("todos", {
			text: args.text,
			completed: false,
		});
		return await ctx.db.get(newTodoId);
	},
});

export const toggle = mutation({
	args: {
		id: v.id("todos"),
		completed: v.boolean(),
	},
	handler: async (ctx, args) => {
		await ctx.db.patch(args.id, { completed: args.completed });
		return { success: true };
	},
});

export const deleteTodo = mutation({
	args: {
		id: v.id("todos"),
	},
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
		return { success: true };
	},
});

// Functions for HTTP actions with Privy authentication
export const createWithUserId = mutation({
	args: {
		text: v.string(),
		userId: v.string(),
	},
	handler: async (ctx, args) => {
		const newTodoId = await ctx.db.insert("todos", {
			text: args.text,
			completed: false,
			userId: args.userId,
			createdAt: Date.now(),
		});
		return await ctx.db.get(newTodoId);
	},
});

export const getByUserId = query({
	args: {
		userId: v.string(),
	},
	handler: async (ctx, args) => {
		return await ctx.db
			.query("todos")
			.filter((q) => q.eq(q.field("userId"), args.userId))
			.collect();
	},
});
