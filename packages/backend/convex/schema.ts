import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
	todos: defineTable({
		text: v.string(),
		completed: v.boolean(),
		userId: v.optional(v.string()), // User ID for authenticated todos
		createdAt: v.optional(v.number()), // Creation timestamp
	}),
});
