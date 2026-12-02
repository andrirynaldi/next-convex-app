import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CommentSection } from "@/components/web/CommentSection";
import { PostPresence } from "@/components/web/PostPresence";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getToken } from "@/lib/auth-server";
import { fetchQuery, preloadQuery } from "convex/nextjs";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";


interface iAProps{
    params: Promise<{
        postId: Id<"posts">;
    }>
}


export async function generateMetadata({ params }: iAProps): Promise<Metadata> {
    'use cache'
    const { postId } = await params;
    const post = await fetchQuery(api.post.getPostById, { postId });
    if (!post) {
        return {
            title:"Page not found"
        }
    }
    return {
        title: post.title,
        description: post.body
    }
}

export default function PostIdRoute({ params }: iAProps) {
    
    return (

        <Suspense fallback={<PostLoading/>}>
            <PostContent params={params}/>
        </Suspense>
    )
}

async function PostContent({ params }: iAProps) {
    const {postId}=await params
    const token = await getToken();

    const [post,preloadedComments, userId] = await Promise.all([
        await fetchQuery(api.post.getPostById, { postId }),
        await preloadQuery(api.comments.getCommentsByPostId, {
        postId
        }),
        await fetchQuery(api.presence.getUserId,{},{token})
    ])

    if (!userId) {
        redirect("/auth/login")
    }



    if (!post) {
        return (
            <div>
                <h1 className="text-6xl font-extrabold text-red-500 py-20">No Post found</h1>
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto py-8 px-4 animate-in fade-in duration-500 relative">
            <Link href="/blog" className={buttonVariants({variant:"outline", className:"mb-4"})} >
                <ArrowLeft className="size-4" />Back to blog
            </Link>

            <div className="relative w-full h-100 mb-8 rounded-xl overflow-hidden shadow-sm">
                <Image src={post.imageUrl ?? "https://images.pexels.com/photos/1181449/pexels-photo-1181449.jpeg"} alt={post.title} fill loading="eager"
                    className="object-cover hover:scale-105 transition-transform duration-500"  />
            </div>

            <div className="space-y-4 flex flex-col">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">{post.title}</h1>
                <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">Posted on : {new Date(post._creationTime).toLocaleDateString("en-US")}</p>
                    {userId && <PostPresence roomId={post._id} userId={userId}/>}
                </div>
            </div>

            <Separator className="my-8"/>

            <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">{post.body}</p>

            <Separator className="my-8" />
            <CommentSection preloadedComments={preloadedComments}/>
        </div>
    )
}

function PostLoading() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="h-10 w-32 rounded-md bg-muted animate-pulse mb-8" />
      <div className="w-full h-100 rounded-xl bg-muted animate-pulse mb-8" />
      <div className="h-10 w-3/4 rounded-md bg-muted animate-pulse mb-4" />
      <div className="h-4 w-1/3 rounded-md bg-muted animate-pulse mb-8" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded bg-muted animate-pulse" />
        <div className="h-4 w-full rounded bg-muted animate-pulse" />
        <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
      </div>
    </div>
  );
}