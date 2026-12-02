import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { authComponent } from "./auth";
import { Doc, Id } from "./_generated/dataModel";

// Create a new post with the given text
export const createPost = mutation({
    args: { title: v.string(), body: v.string(), imageStorageId: v.id("_storage") },
    handler: async (ctx, args) => {
        const user = await authComponent.safeGetAuthUser(ctx);
        if (!user) {
            throw new ConvexError("Not Authenticated!");
        }
        const blogArticle = await ctx.db.insert(
            "posts", {
            title: args.title,
            body: args.body,
            authorId: user._id,
            imageStorageId: args.imageStorageId
        });
        return blogArticle;
    },
});

//get all post
export const getPost = query({
    args: {},
    handler: async (ctx) => {
        const posts = await ctx.db.query("posts").order("desc").collect();
        return await Promise.all(
            posts.map(async (post) => {
                const resolvedImageUrl = post.imageStorageId !== undefined ?
                    await ctx.storage.getUrl(post.imageStorageId) : null;
                return {
                    ...post,
                    imageUrl: resolvedImageUrl,
                }
            })
        )
    }
})

//Upload URL
export const generateUploadImageUrl = mutation({
    args: {},
    handler: async (ctx) => {
        const user = await authComponent.safeGetAuthUser(ctx);
        if (!user) {
            throw new ConvexError("Not Authenticated!");
        }
        return ctx.storage.generateUploadUrl();
    },
})

//get post by id
export const getPostById = query({
    args: {
        postId: v.id("posts")
    },
    handler: async (ctx, args) => {
        const post = await ctx.db.get(args.postId);

        if (!post) {
            return null;
        }

        const resolvedImgUrl = post.imageStorageId !== undefined ?
            await ctx.storage.getUrl(post.imageStorageId) : null;

        return {
            ...post,
            imageUrl: resolvedImgUrl
        }
    }
});


interface searchPostType {
    _id: Id<"posts">
    title: string
    body: string
}

export const searchPost = query({
    args: {
        term: v.string(),
        limit: v.number()
    },
    handler: async (ctx, args) => {
        const limit = args.limit;

        const results: Array<searchPostType> = [];

        const seen = new Set();

        const pushDocs = async (docs: Array<Doc<"posts">>) => {
            for (const doc of docs) {
                if (seen.has(doc._id)) continue;

                seen.add(doc._id);
                results.push({
                    _id: doc._id,
                    title: doc.title,
                    body: doc.body
                });

                if (results.length > limit) break;
            }
        };

        const titleMatches = await ctx.db.query("posts")
            .withSearchIndex("search_title", (q) => q.search("title", args.term)).take(limit);
        await pushDocs(titleMatches);

        if (results.length < limit) {
            const bodyMatches = await ctx.db.query("posts")
                .withSearchIndex("search_body", (q) => q.search("body", args.term)).take(limit);
            await pushDocs(bodyMatches);
        }
        return results;
    }
})

